import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

export interface AISuggestion {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  reason: string;
  ingredients: string[];
}

export interface AIAlternative {
  original: string;
  alternative: string;
  caloriesSaving: number;
  benefits: string;
  recipeOutline: string;
}

// Healthy alternative dictionary fallback
const FALLBACK_ALTERNATIVES: Record<string, Omit<AIAlternative, "original">> = {
  pizza: {
    alternative: "Cauliflower Crust Veggie Pizza",
    caloriesSaving: 350,
    benefits: "Significantly lowers simple carbohydrates, gluten-free, and packs 3x more dietary fiber from vegetable sources.",
    recipeOutline: "Use a blended cauliflower, egg, and parmesan base. Top with sugar-free tomato sauce, fresh spinach, mushrooms, bell peppers, and moderate low-fat mozzarella."
  },
  burger: {
    alternative: "Grilled Turkey Burger in Lettuce Wrap",
    caloriesSaving: 280,
    benefits: "Replaces high-fat beef with lean poultry, eliminates refined flour bun carbs, and adds fresh crunch.",
    recipeOutline: "Grill a lean ground turkey patty seasoned with garlic and onion powder. Wrap in large iceberg or romaine lettuce leaves with avocado slices, tomato, and red onion."
  },
  "french fries": {
    alternative: "Air-Fried Paprika Sweet Potato Wedges",
    caloriesSaving: 180,
    benefits: "Lower glycemic index carb source, rich in Vitamin A, and utilizes minimal heart-healthy olive oil instead of deep frying.",
    recipeOutline: "Slice sweet potatoes into wedges, toss with 1 tsp olive oil, sea salt, and smoked paprika. Air-fry at 400°F (200°C) for 15-20 minutes until crispy."
  },
  soda: {
    alternative: "Sparkling Water with Fresh Muddled Berries & Lime",
    caloriesSaving: 150,
    benefits: "Zero added sugars or high-fructose corn syrup, completely natural hydration, and provides a light antioxidant boost.",
    recipeOutline: "Muddle 3-4 fresh raspberries or strawberries at the bottom of a glass. Fill with ice, pour unflavored sparkling water, and squeeze half a fresh lime."
  },
  "potato chips": {
    alternative: "Baked Kale Chips with Nutritional Yeast",
    caloriesSaving: 120,
    benefits: "Provides a satisfying crunch with high iron, fiber, vitamin K, and a cheesy flavor from protein-rich nutritional yeast.",
    recipeOutline: "Wash and dry kale thoroughly. Tear into bite-sized pieces, toss with a touch of olive oil, salt, and nutritional yeast. Bake at 350°F (175°C) for 10-12 minutes."
  },
  "ice cream": {
    alternative: "Creamy Banana 'Nice Cream'",
    caloriesSaving: 200,
    benefits: "Naturally sweet with zero added processed sugars, rich in potassium, and dairy-free.",
    recipeOutline: "Peel and freeze 2 ripe bananas. Blend in a high-speed food processor with a splash of almond milk and 1/2 tsp vanilla extract until it reaches soft-serve consistency."
  },
  "white bread": {
    alternative: "Sprouted Whole Grain Ezekiel Bread",
    caloriesSaving: 40,
    benefits: "Complete protein source from sprouted grains and legumes, higher fiber, and slower digestion to prevent blood sugar spikes.",
    recipeOutline: "Substitute standard sandwich bread with sprouted grain bread. Toast lightly to bring out the nutty flavor."
  },
  pasta: {
    alternative: "Zucchini Noodles (Zoodles) with Pesto",
    caloriesSaving: 220,
    benefits: "Ultra low-calorie, gluten-free, keto-friendly, and delivers a full serving of green vegetables.",
    recipeOutline: "Spiralize 2 medium green zucchinis. Sauté in a pan with 1 tsp olive oil for 2-3 minutes until warm but still firm. Toss with 1-2 tbsp fresh basil pesto."
  }
};

export async function getAIMealSuggestions(
  dailyGoalCalories: number,
  loggedCaloriesToday: number,
  remainingCalories: number,
  weightGoal: string = "MAINTAIN"
): Promise<AISuggestion[]> {
  if (!apiKey) {
    console.log("Gemini API key not configured. Returning custom dynamic fallback recommendations.");
    
    // Dynamic mock response based on calories remaining
    if (remainingCalories <= 300) {
      return [
        {
          name: "High-Protein Greek Yogurt Parfait",
          calories: 180,
          protein: 15,
          carbs: 18,
          fat: 3,
          reason: "Perfect high-protein, low-calorie snack that keeps you full without exceeding your daily calorie budget.",
          ingredients: ["150g non-fat Greek yogurt", "30g fresh blueberries", "10g chia seeds"]
        },
        {
          name: "Salted Almonds & Cucumber Slices",
          calories: 120,
          protein: 4,
          carbs: 6,
          fat: 10,
          reason: "Provides healthy monounsaturated fats and hydration from cucumber to stabilize evening blood sugar.",
          ingredients: ["15 raw almonds", "1 medium English cucumber", "Pinch of sea salt"]
        },
        {
          name: "Egg White Veggie Scramble",
          calories: 140,
          protein: 18,
          carbs: 4,
          fat: 2,
          reason: "Almost pure lean protein, excellent for post-workout recovery or a late-night light dinner option.",
          ingredients: ["4 egg whites", "50g fresh spinach", "50g diced tomatoes", "1 tsp olive oil"]
        }
      ];
    } else if (remainingCalories <= 700) {
      return [
        {
          name: "Lemon Herb Grilled Chicken Salad",
          calories: 420,
          protein: 38,
          carbs: 15,
          fat: 18,
          reason: "High protein and low glycemic index. Fits perfectly in your mid-range calorie allowance to support muscle synthesis.",
          ingredients: ["150g grilled chicken breast", "2 cups mixed baby greens", "1/2 cucumber", "1 tbsp olive oil vinaigrette"]
        },
        {
          name: "Seared Salmon with Steamed Asparagus",
          calories: 460,
          protein: 34,
          carbs: 8,
          fat: 28,
          reason: "Rich in Omega-3 fatty acids and highly anti-inflammatory, promoting cellular health and weight regulation.",
          ingredients: ["150g wild-caught salmon fillet", "150g fresh asparagus", "1 tsp butter", "1/2 lemon"]
        },
        {
          name: "Sesame Tofu Quinoa Bowl",
          calories: 440,
          protein: 16,
          carbs: 52,
          fat: 14,
          reason: "A balanced plant-based meal combining complex carbohydrates, complete plant proteins, and healthy fats.",
          ingredients: ["120g firm organic tofu", "1/2 cup cooked quinoa", "100g steamed broccoli", "1 tbsp low-sodium soy sauce"]
        }
      ];
    } else {
      return [
        {
          name: "Hearty Sweet Potato and Lentil Curry",
          calories: 520,
          protein: 22,
          carbs: 82,
          fat: 10,
          reason: "Provides clean fuel, packed with slow-digesting carbohydrates and prebiotic fiber to satisfy high caloric windows.",
          ingredients: ["1 cup brown lentils", "1 medium sweet potato, cubed", "1/2 cup light coconut milk", "Curry spices", "Garlic and ginger"]
        },
        {
          name: "Mediterranean Beef & Rice Bowl",
          calories: 610,
          protein: 42,
          carbs: 55,
          fat: 22,
          reason: "Great macro density to fuel active profiles or weight gain goals, rich in bioavailable iron and zinc.",
          ingredients: ["150g lean ground beef", "1 cup cooked brown jasmine rice", "50g diced tomatoes", "30g hummus", "5 black olives"]
        },
        {
          name: "Avocado Chicken Pasta Bowl",
          calories: 580,
          protein: 38,
          carbs: 60,
          fat: 20,
          reason: "Combines lean poultry, heart-healthy monounsaturated fats from avocado, and complex carbs to replenish glycogen.",
          ingredients: ["120g grilled chicken breast", "75g whole-grain penne pasta", "1/2 mashed avocado", "Cherry tomatoes", "Lemon juice"]
        }
      ];
    }
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are a professional nutrition and dietetics AI assistant. 
      The user has:
      - Daily Target: ${dailyGoalCalories} kcal
      - Consumed Today: ${loggedCaloriesToday} kcal
      - Calories Remaining: ${remainingCalories} kcal
      - Fitness Goal: ${weightGoal}
      
      Recommend 3 appropriate, healthy, and realistic meals that fit this calorie limit and support their goal.
      Provide the output in STRICT JSON format matching the following typescript array structure:
      Array<{
        name: string;
        calories: number;
        protein: number; // in grams
        carbs: number;   // in grams
        fat: number;     // in grams
        reason: string;  // why this fits their current calorie gap/goal
        ingredients: Array<string>;
      }>
      Do not output any markdown wrapper except the raw JSON array or a codeblock containing it. Do not write any normal chat text.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    
    // Clean up codeblock markers if present
    const cleanJson = responseText
      .replace(/^```json/i, "")
      .replace(/^```/i, "")
      .replace(/```$/, "")
      .trim();

    return JSON.parse(cleanJson) as AISuggestion[];
  } catch (error) {
    console.error("Error generating AI suggestions from Gemini:", error);
    // Fall back to local rules
    return getAIMealSuggestions(dailyGoalCalories, loggedCaloriesToday, remainingCalories, "MAINTAIN");
  }
}

export async function getAIHealthyAlternatives(foodName: string): Promise<AIAlternative> {
  const normFood = foodName.toLowerCase().trim();

  if (!apiKey) {
    console.log(`Gemini API key not configured. Matching fallback dictionary for '${normFood}'.`);
    
    // Check direct dictionary match
    if (FALLBACK_ALTERNATIVES[normFood]) {
      return {
        original: foodName,
        ...FALLBACK_ALTERNATIVES[normFood]
      };
    }

    // Partial search
    const key = Object.keys(FALLBACK_ALTERNATIVES).find(k => normFood.includes(k) || k.includes(normFood));
    if (key) {
      return {
        original: foodName,
        ...FALLBACK_ALTERNATIVES[key]
      };
    }

    // Default fallback return
    return {
      original: foodName,
      alternative: `Home-cooked Organic ${foodName}`,
      caloriesSaving: 120,
      benefits: "Home cooking lets you control sugar, sodium, and cooking oils. Replaces industrial additives with wholesome spices.",
      recipeOutline: `Use clean protein sources, cook with small amounts of olive/coconut oil, limit processed sauces, and double the vegetables in the recipe.`
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert culinary nutritionist. The user wants a healthy alternative for the food: "${foodName}".
      Provide a highly appealing, nutritious, and practical alternative.
      Provide the output in STRICT JSON format matching the following typescript structure:
      {
        original: string; // The original food name passed in: "${foodName}"
        alternative: string; // Name of the healthier alternative
        caloriesSaving: number; // Estimated calories saved per typical serving
        benefits: string; // Nutritional advantages (e.g., lower sodium, higher fiber, better fats)
        recipeOutline: string; // Brief 2-3 sentence guide on how to prepare/assemble the alternative
      }
      Do not output any markdown wrapper except the raw JSON object. Do not write any normal chat text.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    
    const cleanJson = responseText
      .replace(/^```json/i, "")
      .replace(/^```/i, "")
      .replace(/```$/, "")
      .trim();

    return JSON.parse(cleanJson) as AIAlternative;
  } catch (error) {
    console.error(`Error generating AI alternative for ${foodName} from Gemini:`, error);
    // Fall back to local dictionary
    if (FALLBACK_ALTERNATIVES[normFood]) {
      return { original: foodName, ...FALLBACK_ALTERNATIVES[normFood] };
    }
    return {
      original: foodName,
      alternative: `Home-cooked Organic ${foodName}`,
      caloriesSaving: 120,
      benefits: "Home cooking lets you control sugar, sodium, and cooking oils. Replaces industrial additives with wholesome spices.",
      recipeOutline: `Use clean protein sources, cook with small amounts of olive/coconut oil, limit processed sauces, and double the vegetables in the recipe.`
    };
  }
}
