import type { NavigationLink } from "../types/navType";

export const userLinks : NavigationLink[] = [
    {
        label: "Home",
        path: "/user/dashboard"
    },
    {
        label: "Explore",
        SubLinks : [
        {
            label: "Complaints",
            path: "/user/dashboard/complaints"
        },
        {
            label: "Suggestions",
            path: "/user/dashboard/suggestions"
        },
        {
            label: "Feedback",
            path: "/user/dashboard/feedback"
        },
        {
            label: "Notices",
            path: "/user/dashboard/notices"
        }]
    },
    {
        label: "My Submissions",
        path: "/user/dashboard/mysubmissions"
    },
];