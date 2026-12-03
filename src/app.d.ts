declare global {
    namespace App {
        interface Locals {
            user: {
                id: string;
                username: string;
                displayName: string;
                avatar: string | null;
                expires: number;
            } | null;

            isAdmin: boolean;
        }
    }
}

export {};