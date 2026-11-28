let pending = null;

export const setRegistrationResult = (data) => { pending = data; };
export const getRegistrationResult = () => pending;
