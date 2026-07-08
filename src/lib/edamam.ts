export interface EdamamRecipe {
  id: string;
  label: string;
  image: string;
  url: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sugar: number;
  sodium: number;
  ingredients: string[];
  healthLabels: string[];
  cuisineType: string[];
  mealType: string[];
  totalTime: number;
  instructions: string[];
}

// Rich mock catalog of recipes with complete data
export const FALLBACK_RECIPES: EdamamRecipe[] = [
  {
    id: "avocado-toast",
    label: "Avocado Toast with Egg",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80",
    url: "https://example.com/avocado-toast",
    calories: 380,
    protein: 15,
    fat: 22,
    carbs: 28,
    fiber: 7,
    sugar: 3,
    sodium: 480,
    ingredients: [
      "2 slices of whole grain bread",
      "1 ripe avocado",
      "2 large eggs",
      "1 tsp olive oil",
      "Pinch of red pepper flakes",
      "Salt and black pepper to taste"
    ],
    healthLabels: ["Vegetarian", "High-Protein", "Sugar-Conscious"],
    cuisineType: ["American"],
    mealType: ["breakfast"],
    totalTime: 12,
    instructions: [
      "Toast the whole grain bread slices to your desired crispiness.",
      "Cut the avocado in half, remove the pit, and scoop the flesh into a bowl.",
      "Mash the avocado with a fork and season with salt, pepper, and a dash of lemon juice if desired.",
      "Heat olive oil in a non-stick pan over medium heat and fry the eggs to your preference (sunny-side up recommended).",
      "Spread the mashed avocado evenly across the toasted bread slices.",
      "Top each slice with a fried egg.",
      "Sprinkle red pepper flakes, salt, and freshly cracked black pepper on top. Serve warm."
    ]
  },
  {
    id: "quinoa-salad-bowl",
    label: "Quinoa Veggie Salad Bowl",
    image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=600&auto=format&fit=crop&q=80",
    url: "https://example.com/quinoa-salad",
    calories: 420,
    protein: 12,
    fat: 16,
    carbs: 58,
    fiber: 10,
    sugar: 4,
    sodium: 350,
    ingredients: [
      "1 cup cooked quinoa",
      "1/2 cup cherry tomatoes, halved",
      "1/2 cup cucumber, diced",
      "1/4 cup red onion, finely chopped",
      "1/4 cup feta cheese (optional, omit for Vegan)",
      "2 tbsp olive oil",
      "1 tbsp lemon juice",
      "Salt and pepper to taste"
    ],
    healthLabels: ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Low-Sugar"],
    cuisineType: ["Mediterranean"],
    mealType: ["lunch"],
    totalTime: 15,
    instructions: [
      "Rinse and cook quinoa according to package instructions, then let it cool to room temperature.",
      "In a large bowl, combine the cooled quinoa, halved cherry tomatoes, diced cucumbers, and chopped red onions.",
      "Whisk together olive oil, fresh lemon juice, salt, and pepper in a small bowl to create the dressing.",
      "Drizzle the dressing over the salad and toss gently to combine.",
      "Top with crumbled feta cheese if using, or pumpkin seeds for a vegan crunch. Serve chilled."
    ]
  },
  {
    id: "grilled-salmon-asparagus",
    label: "Garlic Butter Grilled Salmon",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80",
    url: "https://example.com/grilled-salmon",
    calories: 480,
    protein: 38,
    fat: 32,
    carbs: 8,
    fiber: 3,
    sugar: 1,
    sodium: 540,
    ingredients: [
      "6 oz salmon fillet",
      "1 bunch of fresh asparagus, trimmed",
      "2 tbsp melted butter (or olive oil for Dairy-Free)",
      "2 cloves garlic, minced",
      "1 lemon, sliced",
      "Salt, pepper, and dill to taste"
    ],
    healthLabels: ["High-Protein", "Low-Carb", "Gluten-Free", "Dairy-Free", "Keto-Friendly"],
    cuisineType: ["Nordic"],
    mealType: ["dinner"],
    totalTime: 20,
    instructions: [
      "Preheat your grill or oven broiler to medium-high heat.",
      "In a small bowl, mix the melted butter (or olive oil) and minced garlic.",
      "Place the salmon fillet and trimmed asparagus on a baking sheet or foil.",
      "Brush the garlic butter mixture generously over both the salmon and the asparagus.",
      "Season with salt, black pepper, and dry/fresh dill weed.",
      "Top the salmon with a few fresh lemon slices.",
      "Grill or bake for 12-15 minutes, or until the salmon flakes easily with a fork and asparagus is tender-crisp. Serve hot."
    ]
  },
  {
    id: "berry-chia-pudding",
    label: "Vanilla Berry Chia Pudding",
    image: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=600&auto=format&fit=crop&q=80",
    url: "https://example.com/chia-pudding",
    calories: 220,
    protein: 6,
    fat: 9,
    carbs: 24,
    fiber: 11,
    sugar: 8,
    sodium: 90,
    ingredients: [
      "3 tbsp chia seeds",
      "1 cup unsweetened almond milk",
      "1/2 tsp vanilla extract",
      "1 tbsp maple syrup or honey",
      "1/2 cup mixed fresh berries (strawberries, blueberries)"
    ],
    healthLabels: ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Low-Carb"],
    cuisineType: ["French"],
    mealType: ["snack"],
    totalTime: 5,
    instructions: [
      "In a jar or medium bowl, whisk together the chia seeds, almond milk, vanilla extract, and maple syrup.",
      "Let the mixture sit for 5 minutes, then stir again to break up any clumps of seeds.",
      "Cover the jar and place it in the refrigerator for at least 4 hours (or overnight) to let it thicken into a pudding.",
      "Before serving, stir the pudding well.",
      "Layer or top the chia pudding with fresh mixed berries. Enjoy cold."
    ]
  },
  {
    id: "keto-chicken-breast",
    label: "Keto Creamy Tuscan Chicken",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&auto=format&fit=crop&q=80",
    url: "https://example.com/tuscan-chicken",
    calories: 540,
    protein: 42,
    fat: 38,
    carbs: 6,
    fiber: 2,
    sugar: 2,
    sodium: 620,
    ingredients: [
      "2 large chicken breasts, sliced thin",
      "1 tbsp olive oil",
      "1/2 cup heavy cream",
      "1/4 cup chicken broth",
      "1/2 cup baby spinach",
      "1/4 cup sundried tomatoes, chopped",
      "2 garlic cloves, minced",
      "Parmesan cheese to taste"
    ],
    healthLabels: ["High-Protein", "Low-Carb", "Keto-Friendly", "Gluten-Free", "Sugar-Conscious"],
    cuisineType: ["Italian"],
    mealType: ["dinner"],
    totalTime: 25,
    instructions: [
      "Heat olive oil in a large skillet over medium-high heat. Season chicken breasts with salt and pepper, then sear in the skillet for 5-6 minutes on each side until golden and cooked through. Remove chicken and set aside.",
      "In the same skillet, reduce heat to medium and add minced garlic. Cook for 1 minute until fragrant.",
      "Pour in chicken broth and heavy cream, bringing it to a light simmer.",
      "Add sundried tomatoes and baby spinach. Simmer for 3-4 minutes until the spinach is wilted and the sauce reduces slightly.",
      "Return the chicken and its juices back to the skillet, spooning the sauce over it.",
      "Sprinkle with grated Parmesan cheese and cook for 2 more minutes. Serve hot."
    ]
  },
  {
    id: "lentil-curry",
    label: "Spicy Sweet Potato Lentil Curry",
    image: "https://images.unsplash.com/photo-1545093149-618eb3bcfd4d?w=600&auto=format&fit=crop&q=80",
    url: "https://example.com/lentil-curry",
    calories: 390,
    protein: 16,
    fat: 8,
    carbs: 62,
    fiber: 14,
    sugar: 7,
    sodium: 410,
    ingredients: [
      "1 cup dry red lentils",
      "1 large sweet potato, peeled and cubed",
      "1 can (14oz) light coconut milk",
      "1 yellow onion, diced",
      "2 tbsp curry powder",
      "1 tbsp grated fresh ginger",
      "2 cups vegetable broth",
      "Fresh cilantro for garnish"
    ],
    healthLabels: ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Low-Fat"],
    cuisineType: ["Indian"],
    mealType: ["lunch"],
    totalTime: 30,
    instructions: [
      "In a large pot, heat a splash of water or oil over medium heat. Sauté the diced onion, ginger, and garlic for 3-4 minutes until soft.",
      "Add the curry powder and stir constantly for 1 minute to toast the spices.",
      "Stir in the cubed sweet potato, rinsed red lentils, coconut milk, and vegetable broth.",
      "Bring the mixture to a boil, then reduce heat to low, cover, and simmer for 20-25 minutes, or until the sweet potatoes are tender and lentils are creamy.",
      "Season with salt and pepper to taste. Garnish with chopped fresh cilantro and serve over brown rice if desired."
    ]
  }
];

export async function searchRecipes(
  query: string,
  healthFilters: string[] = []
): Promise<EdamamRecipe[]> {
  const appId = process.env.EDAMAM_APP_ID;
  const appKey = process.env.EDAMAM_APP_KEY;

  if (!appId || !appKey) {
    console.log("Edamam API keys not configured. Returning filtered fallback recipes.");
    // Filter local fallback list
    return FALLBACK_RECIPES.filter((r) => {
      const queryMatch =
        !query ||
        r.label.toLowerCase().includes(query.toLowerCase()) ||
        r.ingredients.some((i) => i.toLowerCase().includes(query.toLowerCase()));

      const filterMatch =
        healthFilters.length === 0 ||
        healthFilters.every((filter) =>
          r.healthLabels.some((label) => label.toLowerCase().replace("-", "") === filter.toLowerCase().replace("-", ""))
        );

      return queryMatch && filterMatch;
    });
  }

  try {
    let url = `https://api.edamam.com/api/recipes/v2?type=public&q=${encodeURIComponent(
      query
    )}&app_id=${appId}&app_key=${appKey}`;

    // Map health filters to API terms
    healthFilters.forEach((filter) => {
      // E.g., vegetarian -> vegetarian
      url += `&health=${encodeURIComponent(filter.toLowerCase())}`;
    });

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Edamam API response failed: ${response.status}`);
    }

    const data = await response.json();
    if (!data.hits || data.hits.length === 0) return [];

    return data.hits.map((hit: any) => {
      const recipe = hit.recipe;
      const id = recipe.uri ? recipe.uri.split("_")[1] : Math.random().toString(36).substring(7);
      
      // Calculate standard macro variables
      const nutrients = recipe.totalNutrients || {};
      
      return {
        id,
        label: recipe.label,
        image: recipe.image,
        url: recipe.url,
        calories: Math.round(recipe.calories / (recipe.yield || 1)),
        protein: Math.round((nutrients.PROCNT?.quantity || 0) / (recipe.yield || 1)),
        fat: Math.round((nutrients.FAT?.quantity || 0) / (recipe.yield || 1)),
        carbs: Math.round((nutrients.CHOCDF?.quantity || 0) / (recipe.yield || 1)),
        fiber: Math.round((nutrients.FIBTG?.quantity || 0) / (recipe.yield || 1)),
        sugar: Math.round((nutrients.SUGAR?.quantity || 0) / (recipe.yield || 1)),
        sodium: Math.round((nutrients.NA?.quantity || 0) / (recipe.yield || 1)),
        ingredients: recipe.ingredientLines || [],
        healthLabels: recipe.healthLabels || [],
        cuisineType: recipe.cuisineType || [],
        mealType: recipe.mealType || [],
        totalTime: recipe.totalTime || 20,
        instructions: [
          "Preheat cooking workspace and assemble ingredients.",
          "Prepare ingredients according to original specifications.",
          `Please visit the recipe creator's page at ${recipe.url} for full step-by-step instructions.`,
          "Plate nicely and log your meal on NutriTrack AI!"
        ]
      };
    });
  } catch (error) {
    console.error("Error fetching recipes from Edamam API:", error);
    return [];
  }
}

export async function getRecipeById(id: string): Promise<EdamamRecipe | null> {
  // Check fallback first
  const fallback = FALLBACK_RECIPES.find((r) => r.id === id);
  if (fallback) return fallback;

  const appId = process.env.EDAMAM_APP_ID;
  const appKey = process.env.EDAMAM_APP_KEY;

  if (!appId || !appKey) {
    return null;
  }

  try {
    const url = `https://api.edamam.com/api/recipes/v2/${id}?type=public&app_id=${appId}&app_key=${appKey}`;
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    if (!data.recipe) return null;

    const recipe = data.recipe;
    const nutrients = recipe.totalNutrients || {};

    return {
      id,
      label: recipe.label,
      image: recipe.image,
      url: recipe.url,
      calories: Math.round(recipe.calories / (recipe.yield || 1)),
      protein: Math.round((nutrients.PROCNT?.quantity || 0) / (recipe.yield || 1)),
      fat: Math.round((nutrients.FAT?.quantity || 0) / (recipe.yield || 1)),
      carbs: Math.round((nutrients.CHOCDF?.quantity || 0) / (recipe.yield || 1)),
      fiber: Math.round((nutrients.FIBTG?.quantity || 0) / (recipe.yield || 1)),
      sugar: Math.round((nutrients.SUGAR?.quantity || 0) / (recipe.yield || 1)),
      sodium: Math.round((nutrients.NA?.quantity || 0) / (recipe.yield || 1)),
      ingredients: recipe.ingredientLines || [],
      healthLabels: recipe.healthLabels || [],
      cuisineType: recipe.cuisineType || [],
      mealType: recipe.mealType || [],
      totalTime: recipe.totalTime || 20,
      instructions: [
        "Preheat cooking workspace and assemble ingredients.",
        "Prepare ingredients according to original specifications.",
        `Please visit the recipe creator's page at ${recipe.url} for full step-by-step instructions.`,
        "Plate nicely and log your meal on NutriTrack AI!"
      ]
    };
  } catch (error) {
    console.error(`Error fetching recipe ${id} from Edamam API:`, error);
    return null;
  }
}
