<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Incharges\SaveInchargePromotionRequest;
use App\Models\Incharge;
use App\Models\InchargePromotion;
use App\Support\PrivateDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Promotions and cash rewards of a team in-charge. The routes only find promotions of the in-charge in the address.
 */
class InchargePromotionController extends Controller
{
    public function __construct(
        private readonly PrivateDocument $documents,
    ) {}

    public function store(SaveInchargePromotionRequest $request, Incharge $incharge): RedirectResponse
    {
        Gate::authorize('update', $incharge);

        $data = Arr::except($request->validated(), 'document');

        $this->documents->saveWith($request->file('document'), $this->documentFolder($incharge), function (array $document) use ($request, $incharge, $data): void {
            $promotion = $incharge->promotions()->create([
                ...$data,
                ...$document,
                'organization_id' => $incharge->organization_id,
                'recorded_by' => $request->user()->id,
            ]);

            if ($promotion->to_rank !== null) {
                $incharge->syncRankFromPromotions($promotion->from_rank);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Promotion or reward recorded.')]);

        return to_route('incharges.promotions', $incharge);
    }

    public function update(SaveInchargePromotionRequest $request, Incharge $incharge, InchargePromotion $promotion): RedirectResponse
    {
        Gate::authorize('update', $incharge);

        $data = Arr::except($request->validated(), 'document');
        $previousRank = $promotion->from_rank;
        $wasRankPromotion = $promotion->to_rank !== null;

        $this->documents->saveWith($request->file('document'), $this->documentFolder($incharge), function (array $document) use ($incharge, $promotion, $data, $previousRank, $wasRankPromotion): void {
            $promotion->update([...$data, ...$document]);

            if ($wasRankPromotion || $promotion->to_rank !== null) {
                $incharge->syncRankFromPromotions($previousRank);
            }
        }, replacedPath: $promotion->document_path);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Promotion or reward updated.')]);

        return to_route('incharges.promotions', $incharge);
    }

    public function destroy(Incharge $incharge, InchargePromotion $promotion): RedirectResponse
    {
        Gate::authorize('update', $incharge);

        DB::transaction(function () use ($incharge, $promotion): void {
            $promotion->delete();

            if ($promotion->to_rank !== null) {
                $incharge->syncRankFromPromotions($promotion->from_rank);
            }
        });

        $this->documents->delete($promotion);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Promotion or reward removed.')]);

        return to_route('incharges.promotions', $incharge);
    }

    public function document(Incharge $incharge, InchargePromotion $promotion): StreamedResponse
    {
        Gate::authorize('view', $incharge);

        return $this->documents->download($promotion);
    }

    public function previewDocument(Incharge $incharge, InchargePromotion $promotion): BinaryFileResponse
    {
        Gate::authorize('view', $incharge);

        return $this->documents->preview($promotion);
    }

    private function documentFolder(Incharge $incharge): string
    {
        return "incharge-promotions/{$incharge->organization_id}";
    }
}
