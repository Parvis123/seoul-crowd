/** Whether an address belongs to Places: the screen itself, or a place's sheet open over it. */
export const onPlaces = (pathname: string) => pathname === '/places' || pathname.startsWith('/place/')
