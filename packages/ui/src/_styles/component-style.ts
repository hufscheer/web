import { style, type StyleRule } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

type VariantRules = Record<string, Record<string, StyleRule>>;

type RecipeOptions<Variants extends VariantRules> = Exclude<
  Parameters<typeof recipe<Variants>>[0],
  undefined
>;

type ComponentRecipeOptions<Variants extends VariantRules> = {
  base?: StyleRule;
  variants?: Variants;
  defaultVariants?: RecipeOptions<Variants>['defaultVariants'];
};

// 앱이 Tailwind 클래스로 덮어쓸 수 있도록 components 레이어에 넣는다.
const withLayer = (rule: StyleRule): StyleRule => ({ '@layer': { components: rule } });

const mapValues = <Key extends string, Value, Result>(
  record: Record<Key, Value>,
  transform: (value: Value) => Result,
) =>
  Object.fromEntries(
    Object.entries<Value>(record).map(([key, value]) => [key, transform(value)]),
  ) as Record<Key, Result>;

export const componentStyle = (rule: StyleRule) => style(withLayer(rule));

export const componentRecipe = <Variants extends VariantRules>({
  base = {},
  variants,
  defaultVariants,
}: ComponentRecipeOptions<Variants>) =>
  recipe({
    base: withLayer(base),
    variants: variants && (mapValues(variants, (group) => mapValues(group, withLayer)) as Variants),
    defaultVariants,
  });
