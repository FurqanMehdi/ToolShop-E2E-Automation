export function generateUser() {
    const uniqueId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

    return {
        firstName: 'Furqan',
        lastName: 'Mehdi',
        dateOfBirth: '1998-05-15',
        street: 'Test Street',
        postalCode: '72200',
        city: 'Karachi',
        state: 'Sindh',
        country: 'PK',
        houseNumber: '42',
        phone: '03001234567',
        email: `furqan${uniqueId}@example.com`,
        password: `Furqan@${uniqueId}Aa!`
    };
}