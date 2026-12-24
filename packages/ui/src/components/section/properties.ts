/** Custom properties `Section` sets inline. */
export const sectionProperties = {
  /**
   * `url(…)` of the `bgLines` image. The asset stays an import of the
   * component (an inline data URI in dist, as before): the package CSS
   * doesn't emit the files its `url()`s would point to.
   */
  bgLines: '--bothub-section-bg-lines',
} as const;
