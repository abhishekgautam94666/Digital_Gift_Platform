import PlatformSettings from '../models/platformSettings.model.js'

const isMaintenanceMode = async (req, res, next) => {
  try {
    const settings = await PlatformSettings.findOne({
      key: 'global',
    })
      .select('maintenanceMode')
      .lean()

    if (settings?.maintenanceMode === true) {
      return res.status(503).json({
        success: false,
        maintenanceMode: true,
        message: 'Platform is temporarily under maintenance. Please try again later.',
      })
    }

    next()
  } catch (error) {
    console.error('Maintenance Mode Check Error:', error)

    // Fail closed: if settings cannot be checked, block the operation.
    return res.status(503).json({
      success: false,
      message: 'Service temporarily unavailable. Please try again later.',
    })
  }
}

export default isMaintenanceMode