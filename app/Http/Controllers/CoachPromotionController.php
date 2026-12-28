<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Coaches\StoreCoachPromotionRequest;
use App\Http\Requests\Coaches\UpdateCoachPromotionRequest;
use App\Models\Coach;
use App\Models\CoachPromotion;
use App\Models\CoachPromotionEvidence;
use App\Models\Member;
use App\Models\Rank;
use App\Rules\CoachPromotionEvidences;
use App\Services\PromotionSyncService;
use App\Support\PrivateDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CoachPromotionController extends Controller
{
    public function __construct(
        private readonly PromotionSyncService $promotionSyncService,
        private readonly PrivateDocument $documents,
    ) {}

    public function store(StoreCoachPromotionRequest $request, Coach $coach): RedirectResponse
    {
        Gate::authorize('managePromotions', $coach);

        $validated = $request->validated();
        $evidences = $validated['evidences'] ?? [];
        unset($validated['evidences'], $validated['document']);

        $data = array_merge($validated, [
            'from_rank' => $request->input('from_rank') ?: $coach->rankMaster?->code,
        ]);

        $this->documents->saveWith($request->file('document'), $this->documentFolder($coach), function (array $document) use ($request, $coach, $data, $evidences): void {
            $promotion = CoachPromotion::create([
                ...$data,
                ...$document,
                'organization_id' => $coach->organization_id,
                'coach_id' => $coach->id,
                'recorded_by' => $request->user()?->id,
                'source' => 'native',
            ]);

            $this->saveEvidences($promotion, $evidences);

            if ($this->promotionSyncService->isCoachRankPromotion($promotion)) {
                $this->syncCoachPromotionState($coach);
            }

            $this->promotionSyncService->syncFromCoach($promotion);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Promotion or reward recorded.')]);

        return to_route('coaches.promotions', $coach);
    }

    public function update(UpdateCoachPromotionRequest $request, Coach $coach, CoachPromotion $promotion): RedirectResponse
    {
        Gate::authorize('managePromotions', $coach);

        abort_if($promotion->coach_id !== $coach->id, 404);

        $validated = $request->validated();
        $shouldSyncEvidences = array_key_exists('evidences', $validated);
        $evidences = $validated['evidences'] ?? [];
        unset($validated['evidences'], $validated['document']);

        $data = array_merge($validated, [
            'from_rank' => $request->input('from_rank') ?: $promotion->from_rank ?: $coach->rankMaster?->code,
        ]);

        $wasRankPromotion = $this->promotionSyncService->isCoachRankPromotion($promotion);

        $this->documents->saveWith($request->file('document'), $this->documentFolder($coach), function (array $document) use ($coach, $promotion, $data, $evidences, $shouldSyncEvidences, $wasRankPromotion): void {
            $promotion->update([...$data, ...$document]);

            if ($shouldSyncEvidences) {
                $promotion->evidences()->delete();
                $this->saveEvidences($promotion, $evidences);
            }

            if ($wasRankPromotion || $this->promotionSyncService->isCoachRankPromotion($promotion)) {
                $this->syncCoachPromotionState($coach);
            }

            $this->promotionSyncService->syncFromCoach($promotion);
        }, replacedPath: $promotion->document_path);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Promotion or reward updated.')]);

        return to_route('coaches.promotions', $coach);
    }

    public function destroy(Coach $coach, CoachPromotion $promotion): RedirectResponse
    {
        Gate::authorize('managePromotions', $coach);

        abort_if($promotion->coach_id !== $coach->id, 404);

        if ($promotion->document_path !== null) {
            $this->deleteDocument($promotion->document_path);
        }

        $this->promotionSyncService->deleteForCoach($promotion);
        $promotion->delete();

        if ($this->promotionSyncService->isCoachRankPromotion($promotion)) {
            $this->syncCoachPromotionState($coach);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Promotion or reward removed.')]);

        return to_route('coaches.promotions', $coach);
    }

    public function document(Coach $coach, CoachPromotion $promotion): StreamedResponse
    {
        $this->authorizeDocumentAccess($coach, $promotion);

        return Storage::disk('local')->download(
            $promotion->document_path,
            $promotion->document_original_name,
        );
    }

    public function previewDocument(Coach $coach, CoachPromotion $promotion): BinaryFileResponse
    {
        $this->authorizeDocumentAccess($coach, $promotion);

        $response = response()->file(
            Storage::disk('local')->path($promotion->document_path),
            array_filter([
                'Content-Type' => $promotion->document_mime_type,
            ]),
        );

        $response->setContentDisposition(
            ResponseHeaderBag::DISPOSITION_INLINE,
            $promotion->document_original_name ?? 'promotion-document',
        );

        return $response;
    }

    private function documentFolder(Coach $coach): string
    {
        return "coach-promotions/{$coach->organization_id}";
    }

    private function deleteDocument(string $path): void
    {
        Storage::disk('local')->delete($path);
    }

    private function authorizeDocumentAccess(Coach $coach, CoachPromotion $promotion): void
    {
        Gate::authorize('view', $coach);
        abort_unless($promotion->coach_id === $coach->id, 404);
        abort_if($promotion->document_path === null, 404);
        abort_unless(Storage::disk('local')->exists($promotion->document_path), 404);
    }

    /**
     * Set the rank and promotion date from the recorded promotions, or back to the joining rank when none is left.
     * Only call this after a change to a rank promotion, so that a reward never resets a rank.
     */
    private function syncCoachPromotionState(Coach $coach): void
    {
        $latestPromotion = CoachPromotion::query()
            ->where('coach_id', $coach->id)
            ->whereNotNull('to_rank')
            ->orderByRaw('promotion_date IS NULL')
            ->orderByDesc('promotion_date')
            ->orderByDesc('id')
            ->first();

        $member = $coach->member ?? ($coach->member_id ? Member::find($coach->member_id) : null);
        $rankCode = $latestPromotion?->to_rank ?? $coach->initial_rank ?? $member?->initial_rank;

        $coach->update(['promotion_date' => $latestPromotion?->promotion_date]);

        if ($rankCode === null) {
            return;
        }

        $rank = Rank::query()
            ->where('code', $rankCode)
            ->orWhere('name', $rankCode)
            ->first();

        if ($rank !== null) {
            $coach->update(['rank_master_id' => $rank->id]);

            if ($coach->member_id !== null) {
                Member::query()
                    ->where('id', $coach->member_id)
                    ->update(['rank' => $rank->code, 'promotion_date' => $latestPromotion?->promotion_date]);
            }
        }
    }

    /**
     * @param  array<int, array{session_id: int, tournament_id: int, event_id?: int|null, team_id?: int|null, achievement_id?: int|null}>  $evidences
     */
    private function saveEvidences(CoachPromotion $promotion, array $evidences): void
    {
        foreach (collect($evidences)->unique(CoachPromotionEvidences::key(...)) as $evidence) {
            CoachPromotionEvidence::create([
                'organization_id' => $promotion->organization_id,
                'coach_promotion_id' => $promotion->id,
                'session_id' => $evidence['session_id'],
                'tournament_id' => $evidence['tournament_id'],
                'event_id' => $evidence['event_id'] ?? null,
                'team_id' => $evidence['team_id'] ?? null,
                'achievement_id' => $evidence['achievement_id'] ?? null,
            ]);
        }
    }
}
