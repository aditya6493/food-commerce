-- Point the featured chicken biryani at the current hero plate asset (cache-bust ?v=3).
update public.dishes
set
  image_url = '/images/dishes/hero-biryani.png?v=3',
  image_alt = 'Chicken dum biryani with basmati rice, cilantro and green chillies'
where name = 'Full Chicken Dum Biryani';