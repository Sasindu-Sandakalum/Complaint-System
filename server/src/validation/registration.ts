type RegistrationData = {
    username: string;
    password: string;
};

export function validateRegistration( data: unknown ) : RegistrationData | null {

    if ( typeof data !== "object" || data === null || Array.isArray(data)) {
        return null;
    }

    if ( Object.keys(data).length !== 2 ) {
        return null;
    }

    if ( !Object.hasOwn(data, "username") || !Object.hasOwn(data, "password") ) {
        return null;
    }

    if ( !("username" in data) || !("password" in data) ) {
        return null;
    }

    if ( typeof data.username !== "string" || typeof data.password !== "string" ) {
        return null;
    }

    if ( data.username.length < 3 || data.username.length > 30 ) {
        return null;
    }

    const invalidUsernameCharacters = /[^A-Za-z0-9_]/;

    if (invalidUsernameCharacters.test(data.username)) {
        return null;
    }

    if ( data.password.length < 15 || data.password.length > 128 ) {
        return null;
    }

    return {
        username: data.username,
        password: data.password
    };
}