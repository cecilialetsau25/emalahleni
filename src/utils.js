export const createPageUrl = (path) => {
    const routes = {
        'Home': '/',
        'ResidentLogin': '/portals/resident',
        'ProviderLogin': '/portals/provider',
        'AdminLogin': '/portals/admin',
        'SuperAdminLogin': '/portals/super-admin',
        'ResidentDashboard': '/dashboard',
        'ProviderDashboard': '/provider',
        'AdminDashboard': '/admin',
        'SuperAdminDashboard': '/super-admin'
    };
    return routes[path] || '/';
};
