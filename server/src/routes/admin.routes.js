
import express from 'express'

import isAuth from '../middlewares/isAuth.js'
import isAdmin from '../middlewares/isAdmin.js'

import {
    getAdminDashboard,
    getAdminUsers,
    getAdminOrders,
    getAdminGifts,
    getAdminTemplates,
    createAdminTemplate,
    updateAdminTemplate,
    deleteAdminTemplate,
    toggleAdminTemplateStatus,
    getAdminPayments,
    getAdminPaymentDetails,
    getAdminRevenueSummary,
    getAdminMonthlyRevenue,
    getAdminAnalyticsOverview,
    getAdminRevenueTrend,
    getAdminTemplatePerformance,
    getAdminGrowthTrend,
    getAdminGiftConversion,
    getAdminProfile,
    updateAdminProfile,
    changeAdminPassword,
    getAdminPlatformSettings,
    updateAdminPlatformSettings,
} from '../controllers/admin.controller.js'
import { adminApiLimiter } from '../middlewares/authRateLimit.js'

const router = express.Router()
router.use(adminApiLimiter)

// Verify admin access
router.get('/verify', isAuth, isAdmin, (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'Admin access verified successfully.',
    })
})

// Dashboard statistics
router.get(
    '/dashboard',
    isAuth,
    isAdmin,
    getAdminDashboard
)

// Users Management
router.get(
    '/users',
    isAuth,
    isAdmin,
    getAdminUsers
)

// User Order
router.get('/orders', isAuth, isAdmin, getAdminOrders)

// User Gifts
router.get('/gifts', isAuth, isAdmin, getAdminGifts)

// GET /api/admin/templates - Admin ke saare templates fetch karna
router.get('/templates', isAuth, isAdmin, getAdminTemplates)

// POST /api/admin/templates - Admin naya gift template create karega
router.post('/templates', isAuth, isAdmin, createAdminTemplate)

// PUT /api/admin/templates/:id - Existing template update karna
router.put('/templates/:id', isAuth, isAdmin, updateAdminTemplate)

// DELETE /api/admin/templates/:id - Template permanently delete karna
router.delete('/templates/:id', isAuth, isAdmin, deleteAdminTemplate)

// PATCH /api/admin/templates/:id/status - Template activate/deactivate karna
router.patch(
    '/templates/:id/status',
    isAuth,
    isAdmin,
    toggleAdminTemplateStatus
)

// GET /api/admin/payments - All payments with filters and pagination
router.get('/payments', isAuth, isAdmin, getAdminPayments)

// GET /api/admin/payments/revenue-summary - Overall revenue summary
router.get(
    '/payments/revenue-summary',
    isAuth,
    isAdmin,
    getAdminRevenueSummary
)

// GET /api/admin/payments/monthly-revenue - Month-wise revenue report
router.get(
    '/payments/monthly-revenue',
    isAuth,
    isAdmin,
    getAdminMonthlyRevenue
)

// GET /api/admin/payments/:id - Single payment ki details
router.get(
    '/payments/:id',
    isAuth,
    isAdmin,
    getAdminPaymentDetails
)

// GET /api/admin/analytics/overview - Date range analytics
router.get(
    '/analytics/overview',
    isAuth,
    isAdmin,
    getAdminAnalyticsOverview
)

// GET /api/admin/analytics/revenue-trend - Daily/monthly revenue trend
router.get(
    '/analytics/revenue-trend',
    isAuth,
    isAdmin,
    getAdminRevenueTrend
)

// GET /api/admin/analytics/template-performance
// Template-wise gifts performance fetch karna
router.get(
    '/analytics/template-performance',
    isAuth,
    isAdmin,
    getAdminTemplatePerformance
)

// GET /api/admin/analytics/growth-trend - User aur gift growth report
router.get(
    '/analytics/growth-trend',
    isAuth,
    isAdmin,
    getAdminGrowthTrend
)

// GET /api/admin/analytics/gift-conversion
// Gift payment conversion aur status analytics fetch karna
router.get(
    '/analytics/gift-conversion',
    isAuth,
    isAdmin,
    getAdminGiftConversion
)

// Get admin profile (protected admin route)
router.get(
    '/settings/profile',
    isAuth,
    isAdmin,
    getAdminProfile
)

// Update admin profile (protected admin route)
router.patch(
    '/settings/profile',
    isAuth,
    isAdmin,
    updateAdminProfile
)

// Change admin password (protected admin route)
router.patch(
    '/settings/change-password',
    isAuth,
    isAdmin,
    changeAdminPassword
)

// Get platform settings (admin only)
router.get(
    '/settings/platform',
    isAuth,
    isAdmin,
    getAdminPlatformSettings
)

// Update platform settings
router.patch(
    '/settings/platform',
    isAuth,
    isAdmin,
    updateAdminPlatformSettings
)

export default router
