/** How a place's sheet leaves when its place is not in the figures: back to what is under it, or to Places when a link opened it with nothing under it. */
export const wayOut = (canGoBack: boolean): 'back' | 'places' => (canGoBack ? 'back' : 'places')
