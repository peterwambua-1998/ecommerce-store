/**
 * WooCommerce Store API — Nonce Fix for Headless React
 *
 * Add this code to your WordPress theme's functions.php
 * (or create a small custom plugin with it).
 *
 * This does two things:
 * 1. Registers GET /wp-json/wc-headless/v1/nonce
 *    Returns a fresh wp_create_nonce('wc_store_api') that the React app
 *    can use as the `Nonce` header on Store API write requests.
 *
 * 2. Adds Access-Control-Expose-Headers so the browser can also read
 *    the X-WC-Store-API-Nonce header directly from Store API responses.
 */

// ─────────────────────────────────────────────────────────────────────────────
// 1. Custom nonce endpoint (no auth required — nonce is public by design)
// ─────────────────────────────────────────────────────────────────────────────

add_action( 'rest_api_init', function () {
    register_rest_route( 'wc-headless/v1', '/nonce', [
        'methods'             => 'GET',
        'callback'            => function () {
            return rest_ensure_response( [
                'nonce' => wp_create_nonce( 'wc_store_api' ),
            ] );
        },
        'permission_callback' => '__return_true',
    ] );
} );

// ─────────────────────────────────────────────────────────────────────────────
// 2. Expose the Store API nonce header so the browser can read it cross-origin
// ─────────────────────────────────────────────────────────────────────────────

add_filter( 'rest_pre_serve_request', function ( $served, $result, $request, $server ) {
    header( 'Access-Control-Expose-Headers: X-WC-Store-API-Nonce, X-WC-Store-API-Nonce-Timestamp' );
    return $served;
}, 10, 4 );

// ─────────────────────────────────────────────────────────────────────────────
// 3. (Optional) Allow your React dev server origin during development
//    Replace http://localhost:5173 with your actual dev URL if different.
// ─────────────────────────────────────────────────────────────────────────────

add_filter( 'rest_allowed_cors_headers', function ( $headers ) {
    $headers[] = 'Nonce';
    return $headers;
} );
