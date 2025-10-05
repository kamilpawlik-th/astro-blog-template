/**
 * Utility Types
 *
 * Helper types for common TypeScript patterns.
 * These are reusable type utilities that can be used throughout the codebase.
 *
 * TypeScript Learning Notes:
 * - Utility types help us transform or combine other types
 * - They're like "functions" but for types, not values
 * - TypeScript has built-in utilities like `Partial<T>`, `Required<T>`, etc.
 * - We can also create our own custom utility types
 */

/**
 * Make all properties of T deeply readonly
 *
 * Unlike TypeScript's built-in `Readonly<T>` which only works at the first level,
 * this recursively makes all nested properties readonly too.
 *
 * TypeScript Learning Notes:
 * - `readonly` prevents property modification after creation
 * - `keyof T` gets all property names of type T
 * - `[K in keyof T]` loops through all properties
 * - Recursion: DeepReadonly<T[K]> applies readonly to nested objects
 *
 * @example
 * ```typescript
 * type Config = {
 *   site: {
 *     name: string;
 *     settings: {
 *       theme: string;
 *     }
 *   }
 * };
 *
 * const config: DeepReadonly<Config> = {
 *   site: {
 *     name: "My Site",
 *     settings: { theme: "dark" }
 *   }
 * };
 *
 * config.site.name = "New Name"; // ❌ Error: readonly
 * config.site.settings.theme = "light"; // ❌ Error: deeply readonly
 * ```
 */
export type DeepReadonly<T> = {
  readonly [K in keyof T]: DeepReadonly<T[K]>;
};

/**
 * Extract the type of array elements
 *
 * TypeScript Learning Notes:
 * - This is a "conditional type" using the `extends` keyword
 * - `T extends (infer U)[]` means "if T is an array, extract the element type"
 * - `infer U` means "figure out what type U should be"
 * - If T is not an array, return T itself
 *
 * @example
 * ```typescript
 * type StringArray = string[];
 * type Element = ArrayElement<StringArray>; // string
 *
 * type BlogPosts = BlogPost[];
 * type Post = ArrayElement<BlogPosts>; // BlogPost
 * ```
 */
export type ArrayElement<T> = T extends (infer U)[] ? U : T;

/**
 * Make specific properties of T optional
 *
 * Useful when you want most fields required, but a few optional.
 *
 * TypeScript Learning Notes:
 * - `Omit<T, K>` removes properties K from T
 * - `Pick<T, K>` selects only properties K from T
 * - `Partial<T>` makes all properties optional
 * - `&` combines two types (intersection)
 *
 * @example
 * ```typescript
 * interface User {
 *   id: string;
 *   name: string;
 *   email: string;
 *   avatar: string;
 * }
 *
 * // Make avatar optional, keep rest required
 * type UserInput = PartialBy<User, 'avatar'>;
 * // Result: { id: string; name: string; email: string; avatar?: string }
 * ```
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Make specific properties of T required
 *
 * Opposite of PartialBy - makes certain optional fields required.
 *
 * @example
 * ```typescript
 * interface Config {
 *   title?: string;
 *   description?: string;
 *   image?: string;
 * }
 *
 * // Make title and description required
 * type RequiredConfig = RequiredBy<Config, 'title' | 'description'>;
 * // Result: { title: string; description: string; image?: string }
 * ```
 */
export type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

/**
 * Extract keys from T where value type matches V
 *
 * Gets property names that have a specific type.
 *
 * @example
 * ```typescript
 * interface Example {
 *   name: string;
 *   age: number;
 *   email: string;
 *   count: number;
 * }
 *
 * type StringKeys = KeysOfType<Example, string>; // 'name' | 'email'
 * type NumberKeys = KeysOfType<Example, number>; // 'age' | 'count'
 * ```
 */
export type KeysOfType<T, V> = {
  [K in keyof T]: T[K] extends V ? K : never;
}[keyof T];
