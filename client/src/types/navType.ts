type NavLinks = {
    label: string,
    path: string
}



export type NavigationLink = NavLinks | { label: string, SubLinks: NavLinks[]};