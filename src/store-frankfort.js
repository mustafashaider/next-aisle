// Store map for the ALDI in Frankfort, built from a photo walk-through on Dec 5, 2026.
//
// zones: sections in walking order, entrance to self-checkout. The order is a
//        best reading of the photos; it can be changed in the app's Settings.
// items: one row per product the family is likely to buy.
//        I(name, zoneId, shelf hint, 'alias|alias', seen, alt)
//        seen = true  -> the spot is confirmed in the photos
//        seen = false -> best guess (that section wasn't photographed yet)
//        alt          -> a second place the same words could mean

const zones = [
  { id: 'entry', short: 'Entrance', name: 'Entrance cooler', where: 'Left-wall cooler just inside the doors' },
  { id: 'produce_wall', short: 'Fruit cooler', name: 'Fruit & veggie cooler', where: 'Left-wall cooler past the entrance' },
  { id: 'produce', short: 'Produce', name: 'Produce stands', where: 'Center stands under the Frankfort ALDI banner' },
  { id: 'salads', short: 'Salads', name: 'Salads', where: 'Left cooler after the fruit & veggies' },
  { id: 'bakery', short: 'Bread', name: 'Bakery & bread', where: 'Sweet Treats, then the bread shelves' },
  { id: 'dairy', short: 'Dairy', name: 'Dairy cooler', where: 'Milk, eggs, yogurt & juice coolers (not in the photos yet)' },
  { id: 'deli', short: 'Deli', name: 'Deli & cheese', where: 'The “Cheese Please” deli wall' },
  { id: 'butter', short: 'Butter', name: 'Butter & bacon doors', where: 'Glass doors under the BUTTER and BACON signs' },
  { id: 'meat', short: 'Meat', name: 'Fresh meat', where: 'Meat cooler (not in the photos yet)' },
  { id: 'snacks', short: 'Snacks', name: 'Chips, cookies & crackers', where: 'Snack aisle (YOGURT sign at the far end)' },
  { id: 'condiments', short: 'Condiments', name: 'Condiments, nuts & dressings', where: 'Nuts, dressings, mayo, ketchup, pickles' },
  { id: 'pantry', short: 'Pasta & rice', name: 'Soup, pasta & rice', where: 'Soup, pasta, sauces and spices; RICE & GRAINS at the end' },
  { id: 'breakfast', short: 'Cereal', name: 'Cereal, bars & canned goods', where: 'Bars, cereal, oats, then canned fruit & veggies' },
  { id: 'drinks', short: 'Drinks', name: 'Water, coffee & drinks', where: 'Water pallets, sports drinks, coffee, soda, juice' },
  { id: 'household', short: 'Household', name: 'Paper & household', where: 'Plates, napkins, paper towels, cleaners, laundry' },
  { id: 'personal', short: 'Personal', name: 'Baby, personal care & pet', where: 'Diapers, toothpaste, shampoo, vitamins, pet food' },
  { id: 'finds', short: 'Finds', name: 'ALDI Finds & holiday', where: 'Center aisle of weekly specials' },
  { id: 'frozen', short: 'Frozen', name: 'Frozen', where: 'Freezer doors: pizza, breakfast, fruit, desserts, veggies, seafood, meals' },
  { id: 'baking', short: 'Baking', name: 'Baking aisle', where: 'Cake mixes, sugar and canned milk; the last aisle before self-checkout' },
];

const rows = [];
function I(name, zone, shelf, aliases = '', seen = true, alt = '') {
  rows.push({ name, zone, shelf, aliases: aliases ? aliases.split('|') : [], seen: !!seen, alt });
}

// Entrance cooler
I('Apple cider', 'entry', 'Cooler just inside the doors', 'cider');
I('Pizza crust', 'entry', 'Entrance cooler, with the take-and-bake items', 'pizza dough|pizza crusts|dough');
I('Ready meals', 'entry', 'Entrance cooler, first doors', 'prepared meals|take and bake|meal kit');

// Fruit & veggie cooler
I('Strawberries', 'produce_wall', 'Fruit cooler, with the berries', 'strawberry');
I('Blueberries', 'produce_wall', 'Fruit cooler, with the berries');
I('Raspberries', 'produce_wall', 'Fruit cooler, with the berries');
I('Blackberries', 'produce_wall', 'Fruit cooler, with the berries');
I('Grapes', 'produce_wall', 'Best guess: fruit cooler near the berries', 'red grapes|green grapes|grape', 0);
I('Cut fruit', 'produce_wall', 'Fruit cooler: cut fruit cups and trays', 'fruit cup|fruit tray|cut pineapple|cut melon');
I('Corn', 'produce_wall', 'Veggie cooler', 'corn on the cob|sweet corn');
I('Broccoli', 'produce_wall', 'Veggie cooler', 'broccoli crowns|broccoli florets');
I('Cucumbers', 'produce_wall', 'Veggie cooler', 'cucumber|mini cucumbers');
I('Carrots', 'produce_wall', 'Veggie cooler', 'baby carrots|carrot');
I('Mushrooms', 'produce_wall', 'Veggie cooler', 'mushroom|white mushrooms|baby bella');
I('Green onions', 'produce_wall', 'Best guess: veggie cooler, near the herbs', 'scallions|green onion', 0);
I('Fresh herbs', 'produce_wall', 'Best guess: veggie cooler', 'cilantro|parsley|basil', 0);

// Produce stands
I('Onions', 'produce', 'Front stand, top tier (yellow, red and white bags)', 'onion|yellow onions|red onions|white onions');
I('Potatoes', 'produce', 'Front stand, big bins under the onions', 'potato|russet potatoes|red potatoes|gold potatoes|baby potatoes');
I('Sweet potatoes', 'produce', 'Low bins along the stand, past the celery', 'sweet potato|yams|yam');
I('Celery', 'produce', 'Low bins on the stand, next to the lettuce');
I('Lettuce', 'produce', 'Low bins on the stand, next to the celery', 'iceberg|iceberg lettuce|head of lettuce|romaine|romaine hearts');
I('Squash', 'produce', 'Top rack of the stand', 'butternut squash|spaghetti squash|acorn squash|zucchini');
I('Garlic', 'produce', 'Best guess: produce stands, near the onions', 'garlic bulbs', 0);
I('Bell peppers', 'produce', 'Produce stands, near the avocados and tomatoes', 'peppers|pepper|green pepper|red pepper|bell pepper');
I('Jalapeños', 'produce', 'Produce stands, next to the peppers', 'jalapeno|jalapenos|hot peppers');
I('Avocados', 'produce', 'Produce stands, next to the tomatoes', 'avocado');
I('Tomatoes', 'produce', 'Far end of the stand, in the “Because Flavor Matters” boxes next to the avocados', 'tomato|roma tomatoes|cherry tomatoes|grape tomatoes');
I('Apples', 'produce', 'Produce stands under the ALDI fresh sign', 'apple|gala|honeycrisp|granny smith');
I('Pears', 'produce', 'Produce stands, beside the apples', 'pear');
I('Bananas', 'produce', 'Bottom shelf behind the big bin of oranges, next to the Cuties (bagged bunches are on the top rack)', 'banana|plantains');
I('Cuties', 'produce', 'Blue Cuties boxes next to the big orange bin', 'clementines|clementine|mandarins|mandarin|halos|cutie');
I('Oranges', 'produce', 'The big cardboard bin of bagged oranges', 'orange|navel oranges|bag of oranges');
I('Lemons', 'produce', 'Top rack, yellow mesh bags', 'lemon');
I('Limes', 'produce', 'Top rack, next to the lemons', 'lime');
I('Melon', 'produce', 'Produce stands', 'cantaloupe|honeydew|watermelon|melons');
I('Pineapple', 'produce', 'Produce stands', 'pineapples');

// Salads
I('Salad bag', 'salads', 'Left cooler: bagged salads and salad kits', 'salad|bagged salad|salad mix|salad kit|caesar salad|chopped salad');
I('Spinach', 'salads', 'Salad cooler', 'baby spinach');
I('Spring mix', 'salads', 'Salad cooler', 'mixed greens|spring greens|arugula|power greens');
I('Little Salad Bar dressing', 'salads', 'Salad cooler, refrigerated dressings', 'refrigerated dressing');

// Bakery & bread
I('Muffins', 'bakery', 'Sweet Treats shelves', 'muffin|blueberry muffins');
I('Croissants', 'bakery', 'Sweet Treats shelves', 'croissant');
I('Pastries', 'bakery', 'Sweet Treats shelves', 'danish|donuts|donut|doughnuts|cinnamon rolls');
I('Bakery cake', 'bakery', 'Sweet Treats shelves', 'pound cake|cake slices|cupcakes');
I('Bread', 'bakery', 'Bread shelves (L’oven Fresh loaves)', 'white bread|sandwich bread|loaf of bread|loaf|italian bread|sourdough');
I('Honey wheat bread', 'bakery', 'Bread shelves: orange L’oven Fresh bag on the bottom shelf', 'honey wheat|wheat bread|whole wheat bread');
I('Hamburger buns', 'bakery', 'Bread shelves', 'buns|hot dog buns|burger buns|bun');
I('Dinner rolls', 'bakery', 'Bread shelves', 'rolls|hawaiian rolls|sub rolls');
I('Pita', 'bakery', 'Bread shelves', 'pita bread|naan|flatbread');
I('Tortillas', 'bakery', 'Bread shelves (more at the RICE & GRAINS end of the pasta aisle)', 'tortilla|flour tortillas|corn tortillas|wraps');
I('Bagels', 'bakery', 'Best guess: bread shelves', 'bagel', 0);
I('English muffins', 'bakery', 'Best guess: bread shelves', 'english muffin', 0);
I('Snack cakes', 'bakery', 'End of the bread shelves by the exit door', 'little debbie|oatmeal cream pies|zebra cakes|honey buns');

// Dairy cooler (not photographed yet)
I('Milk', 'dairy', 'Best guess: dairy coolers, gallons on the bottom shelves', 'whole milk|2 milk|skim milk|fat free milk|1 milk|gallon of milk|lactose free milk', 0);
I('Coconut milk', 'dairy', 'Best guess: dairy cooler near the almond and oat milk (teal half-gallon carton)', 'coconut milk carton|coconutmilk', 0,
  'For the canned cooking kind: Baking aisle, bottom shelf, green cans.');
I('Almond milk', 'dairy', 'Best guess: dairy cooler, next to the coconut milk', 'oat milk|soy milk|almondmilk|oatmilk', 0);
I('Orange juice', 'dairy', 'Best guess: dairy cooler beside the milk', 'oj|orange juice carton|tropicana|simply orange', 0,
  'Shelf-stable juice is in the drinks aisle under the JUICE sign.');
I('Eggs', 'dairy', 'Best guess: dairy cooler', 'egg|dozen eggs|large eggs', 0);
I('Yogurt', 'dairy', 'Best guess: dairy cooler under the YOGURT sign (visible from the far end of the snack aisle)', 'plain yogurt|greek yogurt|yogurt cups|yoghurt|vanilla yogurt', 0);
I('Sour cream', 'dairy', 'Best guess: dairy cooler near the yogurt', '', 0);
I('Cottage cheese', 'dairy', 'Best guess: dairy cooler near the yogurt', '', 0);
I('Heavy cream', 'dairy', 'Best guess: dairy cooler near the creamers', 'heavy whipping cream|whipping cream', 0);
I('Whipped cream', 'dairy', 'Best guess: dairy cooler near the heavy cream (spray cans)', 'whip cream|whipped cream can|reddi whip|reddi wip', 0,
  'If she means the tub of whipped topping: Frozen, DESSERTS doors, bottom shelf.');
I('Coffee creamer', 'dairy', 'Best guess: dairy cooler', 'creamer|half and half|half n half|coffee mate', 0);
I('Biscuit dough', 'dairy', 'Best guess: dairy cooler', 'canned biscuits|crescent rolls|cinnamon roll dough|pillsbury', 0);

// Deli & cheese
I('Cheese', 'deli', '“Cheese Please” deli wall, right half', 'cheddar|swiss|pepper jack|sliced cheese|cheese slices|block cheese|cheese block|string cheese|brie|parmesan');
I('Shredded cheese', 'deli', 'Best guess: Cheese Please wall', 'shredded cheddar|mozzarella|shredded mozzarella|mexican blend', 0);
I('Hummus', 'deli', 'Deli wall, middle shelves (tubs)');
I('Guacamole', 'deli', 'Deli wall, green tubs', 'guac');
I('Lunch meat', 'deli', 'Deli wall, bottom right (Appleton and charcuterie)', 'deli meat|lunchmeat|turkey slices|ham slices|salami|pepperoni|deli turkey|deli ham');
I('Potato salad', 'deli', 'Deli wall, tubs on the right', 'egg salad|chicken salad|macaroni salad|coleslaw');
I('Kombucha', 'deli', 'Deli wall, top left (VitaLife)');
I('Bolthouse smoothies', 'deli', 'Deli wall, bottom-left shelf', 'bolthouse|smoothie|carrot juice');

// Butter & bacon doors
I('Butter', 'butter', 'BUTTER doors, top shelf', 'salted butter|unsalted butter|butter sticks|stick butter');
I('Cream cheese', 'butter', 'BUTTER doors, bottom-left shelf (Happy Farms bricks); tubs are one shelf up', 'cream cheese block|cream cheese bricks|philadelphia|whipped cream cheese');
I('Neufchâtel', 'butter', 'BUTTER doors, top-left shelf', 'neufchatel|light cream cheese');
I('Margarine', 'butter', 'BUTTER doors, lower shelves (Countryside Creamery tubs)', 'butter spread|i cant believe its not butter|country crock|vegetable spread');
I('Bacon', 'butter', 'BACON doors, right side', 'turkey bacon|thick cut bacon');
I('Hot dogs', 'butter', 'BACON doors, middle shelves', 'franks|hotdogs|nathans|beef franks');
I('Sausage', 'butter', 'BACON doors, bottom shelf', 'breakfast sausage|smoked sausage|kielbasa|brats|bratwurst|sausage links');

// Fresh meat (not photographed yet)
I('Chicken', 'meat', 'Best guess: fresh meat cooler', 'chicken breast|chicken thighs|chicken wings|whole chicken|drumsticks|chicken legs', 0);
I('Ground beef', 'meat', 'Best guess: fresh meat cooler', 'hamburger meat|ground chuck|ground meat|beef', 0);
I('Ground turkey', 'meat', 'Best guess: fresh meat cooler', '', 0);
I('Steak', 'meat', 'Best guess: fresh meat cooler', 'ribeye|sirloin|stew meat', 0);
I('Pork', 'meat', 'Best guess: fresh meat cooler', 'pork chops|pork loin|ribs|pork tenderloin', 0);

// Chips, cookies & crackers
I('Chips', 'snacks', 'Snack aisle (Clancy’s bags)', 'potato chips|tortilla chips|doritos|lays|kettle chips|clancys');
I('Salsa', 'snacks', 'Best guess: near the chips', 'queso|dip|chip dip', 0);
I('Pretzels', 'snacks', 'Snack aisle, middle shelves', 'pretzel');
I('Popcorn', 'snacks', 'Snack aisle', 'microwave popcorn');
I('Cheese puffs', 'snacks', 'Snack aisle, near the popcorn', 'cheetos|puffs|cheese curls');
I('Cookies', 'snacks', 'Under the COOKIES sign', 'cookie|oreos|oreo|chips ahoy|chocolate chip cookies|sandwich cookies|vanilla wafers');
I('Chewy chocolate chip cookies', 'snacks', 'COOKIES sign: red Benton’s packs on the top two shelves (Chips Ahoy is on the bottom shelf)',
  'chewy chocolate chip|chewy chocolate chip cookie|bentons chewy|chewy chips ahoy|chewy cookies');
I('Crackers', 'snacks', 'Under the CRACKERS sign', 'cracker|ritz|saltines|club crackers|wheat thins|cheez its|cheez it|goldfish');
I('Graham crackers', 'snacks', 'COOKIES section, bottom shelf (blue Benton’s boxes)', 'graham cracker|grahams');
I('Animal crackers', 'snacks', 'COOKIES section, top shelf (Mini Bear crackers)', 'teddy grahams|mini bear crackers');
I('Rice cakes', 'snacks', 'Best guess: snack aisle', 'rice cake', 0);
I('Fruit snacks', 'snacks', 'Best guess: snack aisle', 'gummies|fruit gummies', 0);

// Condiments, nuts & dressings
I('Nuts', 'condiments', 'NUTS sign at the end of the aisle', 'peanuts|almonds|cashews|walnuts|pecans|mixed nuts|trail mix|pistachios');
I('Dried fruit', 'condiments', 'DRIED FRUIT sign, near the nuts', 'raisins|craisins|dried cranberries|dates|prunes');
I('Salad dressing', 'condiments', 'Under the SALAD DRESSINGS sign', 'dressing|ranch|italian dressing|caesar dressing|vinaigrette');
I('Mayonnaise', 'condiments', 'Condiments, middle shelves', 'mayo|miracle whip');
I('Ketchup', 'condiments', 'Condiments, bottom shelves', 'catsup');
I('Mustard', 'condiments', 'Condiments, top shelves');
I('BBQ sauce', 'condiments', 'Condiments, top shelves', 'barbecue sauce|bbq');
I('Pickles', 'condiments', 'PICKLES & OLIVES section', 'pickle|relish|dill pickles');
I('Olives', 'condiments', 'PICKLES & OLIVES section', 'olive|black olives|green olives');
I('Peanut butter', 'condiments', 'Best guess: near the nuts', 'pb|almond butter', 0);
I('Jelly', 'condiments', 'Best guess: near the peanut butter', 'jam|grape jelly|strawberry jam|preserves', 0);
I('Honey', 'condiments', 'Best guess: near the peanut butter', '', 0);
I('Hot sauce', 'condiments', 'Best guess: with the condiments', 'sriracha|tabasco', 0);
I('Soy sauce', 'condiments', 'Best guess: with the condiments', 'teriyaki', 0);

// Soup, pasta & rice
I('Broth', 'pantry', 'Soup section, cartons on the left', 'chicken broth|beef broth|stock|chicken stock|vegetable broth');
I('Soup', 'pantry', 'Soup section, red and white cans', 'canned soup|chicken noodle soup|cream of chicken|cream of mushroom|tomato soup|campbells');
I('Stuffing', 'pantry', 'Next to the soup, top shelf', 'stuffing mix|stove top');
I('Instant mashed potatoes', 'pantry', 'Next to the stuffing', 'mashed potatoes|instant potatoes|scalloped potatoes|potato flakes');
I('Pasta', 'pantry', 'PASTA & SAUCES sign, bottom shelves (blue boxes)', 'spaghetti|penne|noodles|macaroni|rotini|elbow macaroni|egg noodles|lasagna noodles|linguine|fettuccine');
I('Mac and cheese', 'pantry', 'Pasta section, middle shelf', 'mac n cheese|macaroni and cheese|kraft dinner|kraft mac');
I('Pasta sauce', 'pantry', 'Jars on the shelves after the pasta', 'spaghetti sauce|marinara|alfredo|alfredo sauce|prego|ragu');
I('Spices', 'pantry', 'Spice shelves past the pasta sauce', 'spice|salt|black pepper|garlic powder|onion powder|cinnamon|paprika|seasoning|italian seasoning|chili powder|cumin');
I('Taco kit', 'pantry', 'Yellow taco kits near the tortillas', 'taco shells|taco seasoning|taco dinner|tostadas');
I('Brown rice', 'pantry', 'End of the aisle under the RICE & GRAINS sign, bottom shelves', 'rice|white rice|jasmine rice|basmati rice|minute rice|long grain rice');
I('Dry beans & grains', 'pantry', 'RICE & GRAINS end of the aisle', 'dry beans|dried beans|lentils|quinoa|couscous');
I('Ramen', 'pantry', 'Best guess: soup section', 'ramen noodles|instant noodles|cup noodles|top ramen', 0);
I('Canned tuna', 'pantry', 'Best guess: CANNED MEAT shelf', 'tuna|canned chicken|spam|canned salmon|canned meat', 0);

// Cereal, bars & canned goods
I('Granola bars', 'breakfast', 'BARS sign, before the cereal', 'breakfast bars|cereal bars|fig bars|chewy bars|nutri grain|nature valley');
I('Protein bars', 'breakfast', 'NUTRITION BARS end cap', 'nutrition bars|protein bar|built bar|energy bars|power bars');
I('Protein shakes', 'breakfast', 'NUTRITION BARS end cap, bottom shelf', 'protein shake|premier protein|ensure');
I('Cereal', 'breakfast', 'CEREAL sign (Millville boxes)', 'corn flakes|cheerios|frosted flakes|raisin bran|honey nut|cinnamon toast crunch|rice krispies|special k|fruity pebbles|cocoa puffs|shredded wheat|crispy oats');
I('Oatmeal', 'breakfast', 'Bottom shelves past the cereal (canisters and packets)', 'oats|old fashioned oats|quick oats|instant oatmeal|rolled oats');
I('Granola', 'breakfast', 'Top shelf under the GRANOLA sign');
I('Pancake syrup', 'breakfast', 'Top shelf near the protein pancake mix', 'syrup|maple syrup|log cabin|aunt jemima|mrs butterworth');
I('Toaster pastries', 'breakfast', 'Best guess: near the cereal', 'pop tarts|poptarts', 0);
I('Canned fruit', 'breakfast', 'CANNED FRUIT sign', 'fruit cocktail|canned peaches|mandarin oranges|canned pears|applesauce|apple sauce|canned pineapple');
I('Canned vegetables', 'breakfast', 'Canned goods past the canned fruit', 'canned corn|green beans|canned green beans|canned peas|canned carrots|canned vegetables|canned');
I('Canned beans', 'breakfast', 'Canned goods, bottom shelves', 'black beans|kidney beans|pinto beans|chickpeas|garbanzo beans|baked beans|refried beans');
I('Canned tomatoes', 'breakfast', 'Canned goods', 'diced tomatoes|crushed tomatoes|tomato paste|tomato sauce');

// Water, coffee & drinks
I('Bottled water', 'drinks', 'Pallets of cases at the end of the aisle', 'water|water bottles|case of water|purified water|spring water|gallon of water|distilled water');
I('Sparkling water', 'drinks', 'FLAVORED WATER shelves', 'la croix|lacroix|seltzer|flavored water|sparkling ice|waterloo|club soda');
I('Sports drinks', 'drinks', 'SPORTS DRINKS sign', 'gatorade|powerade|sports drink|electrolyte');
I('Coffee', 'drinks', 'COFFEE & TEA shelves', 'ground coffee|k cups|kcups|coffee pods|instant coffee|whole bean coffee|folgers');
I('Tea', 'drinks', 'Bottled and boxed teas near the soda', 'tea bags|iced tea|green tea|sweet tea|arizona|lipton');
I('Soda', 'drinks', 'Soda shelves (Coke and Summit)', 'coke|pop|sprite|pepsi|ginger ale|dr pepper|root beer|diet coke|soft drinks|cola');
I('Energy drinks', 'drinks', 'ENERGY DRINKS sign', 'monster|celsius|red bull|energy drink');
I('Coconut water', 'drinks', 'Next to the energy drinks (cartons and cans)');
I('Juice', 'drinks', 'Under the JUICE sign: apple, cranberry, grape; juice boxes at the checkout end', 'apple juice|cranberry juice|grape juice|white grape juice|lemon juice|lime juice|tomato juice|lemonade|juice boxes|capri sun|fruit punch');

// Paper & household
I('Paper plates', 'household', 'Paper goods (blue Boulder boxes), plates on the top two shelves', 'plates|paper bowls|bowls|plastic cups|solo cups|cups|plastic forks|cutlery|plastic utensils');
I('Napkins', 'household', 'Bottom shelf next to the paper plates (Boulder napkins), just before the paper towels', 'napkin|paper napkins|serviettes');
I('Paper towels', 'household', 'Under the PAPER TOWELS sign (green Ultra Strong and blue Everyday packs)', 'paper towel|bounty');
I('Toilet paper', 'household', 'Big Willow packs past the pet food', 'tp|bath tissue|toilet tissue');
I('Tissues', 'household', 'Top shelf above the toilet paper', 'kleenex|facial tissue|tissue');
I('Cleaners', 'household', 'HOUSEHOLD CLEANERS sign', 'all purpose cleaner|disinfectant wipes|clorox wipes|lysol|febreze|air freshener|bleach|windex|glass cleaner|cleaning spray|magic eraser|swiffer');
I('Aluminum foil', 'household', 'Middle shelf by the plastic wrap', 'foil|tin foil|reynolds');
I('Plastic wrap', 'household', 'Middle shelf by the foil', 'saran wrap|cling wrap|cling film');
I('Parchment paper', 'household', 'Middle shelf by the plastic wrap', 'wax paper');
I('Zip bags', 'household', 'Top shelf (Boulder Twin Lock boxes)', 'ziploc|ziplock|sandwich bags|freezer bags|storage bags|gallon bags|snack bags');
I('Trash bags', 'household', 'Bottom shelf (yellow Flex boxes)', 'garbage bags|trash can liners|kitchen bags|hefty|glad bags');
I('Dish soap', 'household', 'Middle shelf near the trash bags', 'dawn|dishwashing liquid|dish detergent|dish liquid');
I('Dishwasher pods', 'household', 'Middle shelf (purple Ultra Plus tubs)', 'dishwasher detergent|cascade|dishwasher tabs');
I('Laundry detergent', 'household', 'Under the LAUNDRY sign', 'tide|gain|detergent|laundry pods|tide pods|laundry soap');
I('Fabric softener', 'household', 'LAUNDRY, top shelf', 'downy|dryer sheets|scent beads|softener');
I('Stain remover', 'household', 'LAUNDRY end cap, top shelf', 'oxiclean|oxi clean|shout');

// Baby, personal care & pet
I('Diapers', 'personal', 'BABY end cap, bottom shelf', 'diaper|pull ups|pullups|training pants');
I('Baby wipes', 'personal', 'BABY end cap', 'wipes|wet wipes');
I('Baby food', 'personal', 'BABY end cap, top shelves (pouches and puffs)', 'baby pouches|pouches|baby snacks|formula');
I('Toothpaste', 'personal', 'PERSONAL CARE shelves', 'crest|colgate');
I('Toothbrushes', 'personal', 'PERSONAL CARE shelves', 'toothbrush|floss|dental floss');
I('Mouthwash', 'personal', 'PERSONAL CARE shelves', 'scope|listerine');
I('Shampoo', 'personal', 'PERSONAL CARE, lower shelves', 'conditioner|head and shoulders|pantene');
I('Body wash', 'personal', 'PERSONAL CARE, lower shelves', 'soap|hand soap|bar soap|lotion|body lotion');
I('Deodorant', 'personal', 'PERSONAL CARE, middle shelf', 'razors|razor|cotton swabs|q tips|qtips');
I('Vitamins', 'personal', 'Top shelf (Welby bottles)', 'vitamin|multivitamin|vitamin d|vitamin c|melatonin|fish oil');
I('Medicine', 'personal', 'Top shelf (Welby)', 'tylenol|advil|ibuprofen|acetaminophen|allergy medicine|allergy relief|pain reliever|cold medicine|zyrtec|claritin');
I('Dog food', 'personal', 'PET sign', 'dog treats|dog biscuits|puppy food');
I('Cat food', 'personal', 'PET sign, middle shelves', 'cat treats|wet cat food');
I('Cat litter', 'personal', 'PET sign, bottom shelf (jugs)', 'litter|kitty litter');

// ALDI Finds & holiday
I('ALDI Finds', 'finds', 'ALDI Finds aisle (changes every week)', 'aldi finds|aisle of shame|special buys|wrapping paper|gift wrap|christmas decorations|ornaments|blankets');
I('Holiday candy', 'finds', 'Holiday candy shelves next to ALDI Finds', 'candy|chocolate|kisses|hersheys|m and ms|mms|reeses|candy canes|peppermint bark|chocolates');

// Frozen
I('Frozen pizza', 'frozen', 'PIZZA doors', 'pizza|pizza rolls|hot pockets|french bread pizza|bagel bites|bagel pizzas');
I('Frozen waffles', 'frozen', 'BREAKFAST doors', 'waffles|eggos|eggo|french toast sticks|frozen pancakes|pancakes on a stick|breakfast sandwiches');
I('Frozen fruit', 'frozen', 'FRUIT doors', 'frozen berries|frozen strawberries|frozen mango|frozen blueberries');
I('Ice cream', 'frozen', 'DESSERTS doors, right side', 'icecream|popsicles|ice pops|ice cream sandwiches|mochi|gelato|ice cream bars|sherbet');
I('Whipped topping', 'frozen', 'DESSERTS doors, bottom shelf (white tubs)', 'cool whip|whip topping|cool whip tub|whipped cream tub');
I('Frozen vegetables', 'frozen', 'VEGETABLES doors (green boxes)', 'frozen broccoli|frozen peas|frozen corn|mixed vegetables|frozen veggies|california medley|frozen green beans|frozen spinach|steamers');
I('Frozen seafood', 'frozen', 'SEAFOOD doors', 'shrimp|salmon|tilapia|cod|fish|fish sticks|flounder|crab legs|frozen fish');
I('Frozen meals', 'frozen', 'MEALS doors (lasagna, burritos, bowls)', 'lasagna|burritos|burrito|frozen dinners|tv dinner|frozen meal|egg rolls|mozzarella sticks|pot pie|chicken bowl');
I('Chicken nuggets', 'frozen', 'MEALS doors, the corner by the wall', 'nuggets|chicken tenders|chicken strips|popcorn chicken|frozen chicken');
I('Frozen burgers', 'frozen', 'MEALS doors, top left (beef burgers)', 'burger patties|frozen hamburgers|hamburger patties|veggie burgers');
I('French fries', 'frozen', 'Best guess: freezer doors near the meals', 'fries|tater tots|hash browns|frozen potatoes|potato wedges', 0);
I('Ice', 'frozen', 'Best guess: freezer near the front', 'bag of ice|ice cubes', 0);
I('Frozen food', 'frozen', 'Freezer doors', 'frozen');

// Baking aisle
I('Cake mix', 'baking', 'Top shelf (Baker’s Corner boxes)', 'yellow cake mix|white cake mix|chocolate cake mix|devils food|devils food cake mix|funfetti');
I('Gluten free cake mix', 'baking', 'Top shelf: the yellow “Gluten Free” box right next to the Classic Yellow cake mix (gluten-free brownie mix is beside it)',
  'gluten free cake mix|gf cake mix|gluten free yellow cake mix|gluten free brownie mix|gluten free mix');
I('Brownie mix', 'baking', 'Second shelf (Chewy Fudge and Ghirardelli boxes)', 'brownies|ghirardelli brownie');
I('Muffin & cookie mix', 'baking', 'Middle shelves (Betty Crocker pouches and boxes)', 'muffin mix|cookie mix|sugar cookie mix|banana bread mix|quick bread mix|coffee cake mix');
I('Pancake mix', 'baking', 'Top shelf, right (Bisquick)', 'bisquick|pancake and waffle mix|waffle mix|biscuit mix');
I('Cornbread mix', 'baking', 'Top shelf, far right (Krusteaz and Red Lobster biscuit mix)', 'jiffy|krusteaz|cheddar bay biscuit mix');
I('Pudding', 'baking', 'Second shelf, right (small boxes)', 'jello|jell o|gelatin|pudding mix|instant pudding');
I('Pie filling', 'baking', 'Shelf above the cans (cherry and apple)', 'cherry pie filling|apple pie filling');
I('Pie crust', 'baking', 'Shelf above the cans (graham cracker crusts)', 'graham cracker crust|pie shell|pie shells');
I('Marshmallows', 'baking', 'Bottom-left bins', 'marshmallow|mini marshmallows');
I('Sweetened condensed milk', 'baking', 'Bottom shelf: red-and-white cans, at the end nearest self-checkout', 'condensed milk|eagle brand|sweet condensed milk');
I('Evaporated milk', 'baking', 'Bottom shelf: blue cans next to the condensed milk', 'evaporated|carnation');
I('Canned coconut milk', 'baking', 'Bottom-left shelf: green cans beside the condensed milk', 'coconut milk can|canned coconut milk|coconut cream|cans of coconut milk|coconut milk cans');
I('Canned pumpkin', 'baking', 'Bottom shelf: orange cans', 'pumpkin|pumpkin puree|pumpkin pie filling|libbys pumpkin');
I('Flour', 'baking', 'FLOUR & SUGAR section', 'all purpose flour|bread flour|self rising flour|cornmeal|cornstarch');
I('Sugar', 'baking', 'FLOUR & SUGAR section (big pallet)', 'white sugar|brown sugar|powdered sugar|granulated sugar|confectioners sugar');
I('Stevia', 'baking', 'Top shelf above the big pallet of sugar', 'sweetener|splenda|truvia|sugar substitute|monk fruit|sweet n low|sugar free sweetener');
I('Chocolate chips', 'baking', 'Best guess: baking aisle near the sugar', 'baking chips|semi sweet chips|chocolate chip|morsels|butterscotch chips', 0);
I('Baking soda & powder', 'baking', 'Best guess: near the flour', 'baking soda|baking powder|yeast|vanilla|vanilla extract', 0);
I('Cooking oil', 'baking', 'Best guess: near the flour and sugar', 'oil|vegetable oil|canola oil|olive oil|cooking spray|pam|crisco|shortening', 0);
I('Frosting', 'baking', 'Best guess: near the cake mixes', 'icing|sprinkles', 0);

export const STORE = {
  id: 'frankfort',
  name: 'Frankfort ALDI',
  mappedOn: '2026-12-05',
  zones,
  // ids come from the name so saved spots survive reordering this file
  items: rows.map((r) => ({
    id: r.name.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    ...r,
  })),
};
