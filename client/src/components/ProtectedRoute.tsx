import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router";

type AccountRole =
    | "User"
    | "Moderator"
    | "Authoritative"
    | "Administrator";

type ProtectedRouteProps = {
    children: ReactNode;
    allowedRole: AccountRole;
};

export default function ProtectedRoute({
    children,
    allowedRole
}: ProtectedRouteProps) {

    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState<AccountRole | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {

        const checkAuthentication = async () => {

            try {

                const response = await fetch(
                    "http://127.0.0.1:3000/api/auth/me",
                    {
                        credentials: "include"
                    }
                );

                if (response.status === 401 ||
                    response.status === 403) {

                    setRole(null);
                    return;

                }

                if (!response.ok) {
                    throw new Error("Authentication check failed");
                }

                const data = await response.json();

                setRole(data.user.role);

            } catch (error) {

                console.error(error);
                setError(true);

            } finally {

                setLoading(false);

            }

        };

        checkAuthentication();

    }, []);

    if (loading) {
        return <p>Checking authentication...</p>;
    }

    if (error) {
        return <p>Unable to verify your session. Please refresh.</p>;
    }

    if (!role) {
        return <Navigate to="/login" replace />;
    }

    if (role !== allowedRole) {
        return <p>Access denied. You are not authorized.</p>;
    }

    return <>{children}</>;
}