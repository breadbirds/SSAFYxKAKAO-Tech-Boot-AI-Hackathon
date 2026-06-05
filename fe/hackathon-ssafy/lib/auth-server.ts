import { cookies } from 'next/headers';
import { isDevAuthBypass, mockUser } from './auth-bypass';
import { serverBaseUrl } from './server-url';
import type { User } from './auth';

export async function getServerUser(): Promise<User | null> {
    if (isDevAuthBypass) return mockUser;

    try {
        const cookieStore = await cookies();
        const res = await fetch(`${serverBaseUrl}/api/v1/auth/me`, {
            headers: { Cookie: cookieStore.toString() },
            cache: 'no-store',
        });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}
