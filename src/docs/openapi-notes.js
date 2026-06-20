/**
 * @openapi
 * tags:
 *   - name: Auth
 *   - name: Users
 *   - name: Apartments
 *   - name: Bookings
 *   - name: Reviews
 *   - name: Notifications
 *   - name: Admin
 *   - name: Analytics
 * components:
 *   schemas:
 *     ApiSuccess:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: object
 *     ApiError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *           items:
 *             type: object
 */
