export type GeneratedRecipe = {
  title: string;
  ingredients: string;
  instructions: string;
};

export type SavedRecipe = GeneratedRecipe & {
  id: string;
};

export type CategorizedIngredients = {
  criticalIngredients: string[];
  optionalIngredients: string[];
  explanation: string;
};
