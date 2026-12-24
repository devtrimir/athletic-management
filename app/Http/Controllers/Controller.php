<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

abstract class Controller
{
    /** The sizes offered by the "Rows" buttons in the listing footer. */
    private const LISTING_PAGE_SIZES = [10, 25, 50, 100];

    /**
     * Rows per page for a listing, ignoring any size the footer does not offer.
     */
    protected function perPage(Request $request, int $default = 25): int
    {
        $perPage = $request->integer('per_page', $default);

        return in_array($perPage, self::LISTING_PAGE_SIZES, true) ? $perPage : $default;
    }
}
