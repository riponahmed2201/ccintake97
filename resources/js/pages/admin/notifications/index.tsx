import {
    NotificationList,
    type NotificationsIndexProps,
} from '@/components/notifications/notification-list';
import AdminLayout from '@/layouts/admin-layout';

export default function AdminNotificationsIndex(
    props: NotificationsIndexProps,
) {
    return (
        <AdminLayout
            title="Notifications"
            breadcrumbs={[{ title: 'Notifications' }]}
        >
            <NotificationList {...props} base="/admin" />
        </AdminLayout>
    );
}
