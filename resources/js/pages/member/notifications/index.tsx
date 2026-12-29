import {
    NotificationList,
    type NotificationsIndexProps,
} from '@/components/notifications/notification-list';
import MemberLayout from '@/layouts/member-layout';

export default function MemberNotificationsIndex(
    props: NotificationsIndexProps,
) {
    return (
        <MemberLayout
            title="Notifications"
            breadcrumbs={[{ title: 'Notifications' }]}
        >
            <NotificationList {...props} base="/member" />
        </MemberLayout>
    );
}
