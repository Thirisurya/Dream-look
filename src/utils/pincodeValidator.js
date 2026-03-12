export const checkServiceability = (pincode) => {
    // Simulated Backend Dictionary of Pincode logistics
    const blockedPincodes = ['799001', '799002']; // Extreme remote / unserviceable
    const codDisabledPincodes = ['110001', '400001']; // High historically unverified return zones

    if (blockedPincodes.includes(pincode)) {
        return { status: 'Unserviceable', codAvailable: false, estimatedDays: null };
    }

    return {
        status: 'Serviceable',
        codAvailable: !codDisabledPincodes.includes(pincode),
        estimatedDays: pincode.startsWith('56') ? 1 : 4 // Native City takes 1 day, rest takes 4
    };
};

export const calculateDeliveryDate = (shippingMethod, baseEstimatedDays) => {
    if (!baseEstimatedDays) return null;

    const today = new Date();
    let daysToAdd = baseEstimatedDays;

    if (shippingMethod === 'Express') daysToAdd = Math.max(1, baseEstimatedDays - 2);
    if (shippingMethod === 'Same Day') daysToAdd = 0; // Requires order placed before 11:00 AM

    today.setDate(today.getDate() + daysToAdd);
    return today.toDateString(); // Returns human-readable: "Mon Mar 04 2026"
};
