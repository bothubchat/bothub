/** Custom properties `Background` sets inline. */
export const backgroundProperties = {
  /**
   * `url(…)` of the `grid` image. The asset stays an import of the
   * component (an inline data URI in dist, as before): the package CSS
   * doesn't emit the files its `url()`s would point to.
   */
  grid: '--bothub-background-grid',
} as const;
