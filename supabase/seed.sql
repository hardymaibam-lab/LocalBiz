-- LocalBiz Karnataka demo seed data
-- Safe to run multiple times in Supabase SQL Editor (uses ON CONFLICT DO NOTHING).
-- Includes approved listings for public discovery plus 1 pending item per type for admin moderation demos.

INSERT INTO public.businesses (
  id, owner_id, slug, name, category, location, description, contact_email, status
) VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    '99999999-9999-4999-8999-999999999901',
    'mysuru-loom-craft-demo',
    'Mysuru Loom & Craft',
    'Crafts & gifts',
    'Devaraja Market, Mysuru, Karnataka',
    'Small-batch handloom stoles, rosewood inlays, and natural-dyed home textiles crafted by Mysuru artisans.',
    'hello@mysuruloom.example.in',
    'approved'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    '99999999-9999-4999-8999-999999999902',
    'malnad-harvest-market-demo',
    'Malnad Harvest Market',
    'Fresh produce',
    'Market Road, Chikkamagaluru, Karnataka',
    'Single-estate Arabica coffee, wild forest honey, cardamom, and seasonal hill produce from Chikkamagaluru.',
    'orders@malnadharvest.example.in',
    'approved'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    '99999999-9999-4999-8999-999999999903',
    'bengaluru-oven-house-demo',
    'Bengaluru Oven House',
    'Food & bakery',
    'Basavanagudi, Bengaluru, Karnataka',
    'Neighbourhood sourdough, filter-coffee buns, and warm khara biscuits baked every morning in Basavanagudi.',
    'bake@bengaluruoven.example.in',
    'approved'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    '99999999-9999-4999-8999-999999999904',
    'karavali-everyday-demo',
    'Karavali Everyday',
    'Apparel',
    'Hampankatta, Mangaluru, Karnataka',
    'Breathable coastal-weave cotton kurtas, shirts, and everyday apparel tailored in Mangaluru.',
    'care@karavalieveryday.example.in',
    'approved'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    '99999999-9999-4999-8999-999999999905',
    'hubballi-copper-studio-demo',
    'Hubballi Copper Studio',
    'Home & living',
    'Deshpande Nagar, Hubballi, Karnataka',
    'Hand-hammered copper water vessels and brass lamps awaiting administrator review.',
    'studio@hubballicopper.example.in',
    'pending'
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    '99999999-9999-4999-8999-999999999906',
    'clay-kiln-studio-demo',
    'Clay & Kiln Studio',
    'Home & living',
    'Malleswaram, Bengaluru, Karnataka',
    'Small-batch wheel-thrown ceramics, stoneware pour-overs, and warm tableware crafted in Malleswaram.',
    'kiln@clayandkiln.example.in',
    'approved'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  id, business_id, slug, name, category, description, price, status, review_state
) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'mysuru-handloom-stole-demo',
    'Mysuru Handloom Stole',
    'Handwoven',
    'Soft mulberry-cotton stole woven on a pit loom with subtle zari border.',
    850,
    'active',
    'approved'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111101',
    'karnataka-cotton-table-runner-demo',
    'Handloom Table Runner',
    'Home & living',
    'Indigo and unbleached cotton table runner, 72 inches long.',
    1250,
    'made-to-order',
    'approved'
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'malnad-harvest-box-demo',
    'Malnad Harvest Box',
    'Seasonal produce',
    'Curated box with 250g estate roast coffee, wildflower honey, and black pepper.',
    480,
    'active',
    'approved'
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111103',
    'bengaluru-bun-box-demo',
    'Bengaluru Bun Box (Pack of 6)',
    'Freshly baked',
    'Warm cardamom and filter-coffee glazed buns baked fresh at 7 AM.',
    320,
    'active',
    'approved'
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111104',
    'karavali-cotton-shirt-demo',
    'Karavali Breeze Cotton Shirt',
    'Apparel',
    'Lightweight hand-loomed cotton shirt suited for humid coastal weather.',
    1190,
    'active',
    'approved'
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111103',
    'ragi-millet-cookies-demo',
    'Ragi & Jaggery Cookies',
    'Freshly baked',
    'Crisp finger-millet cookies sweetened with organic jaggery (pending review).',
    240,
    'active',
    'pending'
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '11111111-1111-4111-8111-111111111106',
    'speckled-stoneware-pour-over-demo',
    'Speckled Stoneware Pour-Over',
    'Home & living',
    'Wheel-thrown ceramic coffee pour-over glazed in warm oatmeal and toasted iron oxide speckles.',
    420,
    'active',
    'approved'
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    '11111111-1111-4111-8111-111111111104',
    'mens-boho-cotton-kurta-demo',
    'Men''s Boho Cotton Kurta',
    'Apparel',
    'Breathable cream cotton kurta accented with hand-embroidered gold spiral motifs, tailored in Mangaluru.',
    1390,
    'active',
    'approved'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.promotions (
  id, business_id, title, details, status, review_state, valid_until
) VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111101',
    '15% off handloom stoles this month',
    'Visit Devaraja Market or enquire online for 15% off any two handloom stoles.',
    'active',
    'approved',
    (CURRENT_DATE + INTERVAL '30 days')::date
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '11111111-1111-4111-8111-111111111102',
    'Fresh estate coffee + honey combo',
    'Complimentary 100g spice sampler with every Malnad Harvest Box order.',
    'active',
    'approved',
    (CURRENT_DATE + INTERVAL '21 days')::date
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '11111111-1111-4111-8111-111111111103',
    'Morning filter-coffee bun hour',
    'Buy 4 buns and get 1 complimentary between 8 AM and 11 AM (pending review).',
    'active',
    'pending',
    (CURRENT_DATE + INTERVAL '14 days')::date
  )
ON CONFLICT (id) DO NOTHING;
