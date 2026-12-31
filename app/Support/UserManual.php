<?php

namespace App\Support;

use App\Models\User;

/**
 * The text of the user manual at /user-manual. It lives on the server so the admin
 * chapters (and their screenshots) are only sent to the people who can use them.
 *
 * Screenshots are in resources/manual/shots.
 *
 * @phpstan-type Note array{type: 'note'|'warning'|'tip', text: string}
 * @phpstan-type Block array{heading: string, text?: string, steps?: list<string>, items?: list<string>, notes?: list<Note>, shot?: array{file: string, caption: string}}
 * @phpstan-type Section array{id: string, group: string, audience: 'member'|'gallery'|'admin', title: string, intro: string, blocks: list<Block>}
 */
class UserManual
{
    /**
     * @return list<Section>
     */
    public static function sectionsFor(User $user): array
    {
        $isAdmin = $user->hasRole('super_admin') || $user->can('admin.access');
        $managesPhotos = $isAdmin || $user->isCollegeGalleryAdmin() || $user->can('gallery.manage');

        return array_values(array_filter(self::sections(), fn (array $section): bool => match ($section['audience']) {
            'member' => true,
            'gallery' => $managesPhotos,
            'admin' => $isAdmin,
        }));
    }

    /**
     * @return list<Section>
     */
    public static function sections(): array
    {
        return [...self::gettingStarted(), ...self::memberPortal(), ...self::adminPanel()];
    }

    /**
     * @return list<Section>
     */
    private static function gettingStarted(): array
    {
        $group = 'Getting Started';

        return [
            [
                'id' => 'introduction',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Introduction',
                'intro' => 'ccIntake97 is the portal for cadet college alumni of the 1997 intake. This manual shows you, step by step, how to open an account, complete your profile and use the portal.',
                'blocks' => [
                    [
                        'heading' => 'The process at a glance',
                        'steps' => [
                            'Open an account with **Apply for membership**.',
                            '**Sign in**.',
                            'Fill in **My Profile** and submit it to the Admin.',
                            'Once the Admin checks and approves it, you become a **Verified** member.',
                        ],
                    ],
                    [
                        'heading' => 'What the portal offers',
                        'items' => [
                            'Alumni Directory, My College and connections',
                            'Registration for reunions and events',
                            'News & Notices and the Gallery',
                            'Business Network and Mentorship Hub',
                            'Digital Alumni ID and Help & Support',
                        ],
                    ],
                ],
            ],
            [
                'id' => 'registration',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Registration',
                'intro' => 'You only need a name, an email address and a password to open an account. College details are added later in your profile.',
                'blocks' => [
                    [
                        'heading' => 'Opening an account',
                        'steps' => [
                            'Click **Apply for membership** on the website.',
                            'Enter your **Full Name**, **Email** and **Password**. Fields marked * are required.',
                            'Type the same password again in **Confirm Password**.',
                            'Click **Create Account**. The sign-in page opens next.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'A password needs at least 7 characters, with one capital letter (A–Z), one small letter (a–z) and one number (0–9). A special character (@$!%*?&) is optional.'],
                        ],
                        'shot' => ['file' => 'register.jpg', 'caption' => 'Registration form'],
                    ],
                ],
            ],
            [
                'id' => 'sign-in',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Sign in and password',
                'intro' => 'Use the email address and password you registered with.',
                'blocks' => [
                    [
                        'heading' => 'Signing in',
                        'steps' => [
                            'Enter your **Email address** and **Password** on the **Sign in** page.',
                            'On your own device you may tick **Remember this device**.',
                            'Click **Sign in**.',
                        ],
                        'shot' => ['file' => 'login.jpg', 'caption' => 'Sign in page'],
                    ],
                    [
                        'heading' => 'Forgotten password',
                        'steps' => [
                            'Click **Forgot password?** on the sign-in page.',
                            'Enter your registered email and click **Email me a reset link**.',
                            'Open the link in the email and set a new password.',
                        ],
                        'notes' => [
                            ['type' => 'tip', 'text' => 'If the email does not arrive, check your Spam or Junk folder.'],
                        ],
                    ],
                ],
            ],
        ];
    }

    /**
     * @return list<Section>
     */
    private static function memberPortal(): array
    {
        $group = 'Member Portal';

        return [
            [
                'id' => 'overview',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Overview (Dashboard)',
                'intro' => 'This is the first page after you sign in. It shows how complete your profile is, upcoming events and announcements.',
                'blocks' => [
                    [
                        'heading' => 'Locked menu items',
                        'text' => 'At first most menu items are locked. They open once you have filled in these four details:',
                        'items' => ['Mobile number', 'College', 'Cadet name', 'Cadet number'],
                        'notes' => [
                            ['type' => 'note', 'text' => 'Overview, My Profile and Help & Support stay open even when your profile is incomplete.'],
                        ],
                        'shot' => ['file' => 'dashboard.jpg', 'caption' => 'Member dashboard'],
                    ],
                ],
            ],
            [
                'id' => 'profile',
                'group' => $group,
                'audience' => 'member',
                'title' => 'My Profile',
                'intro' => 'Your profile is filled in over six steps. Click **Save** or **Next** after each step.',
                'blocks' => [
                    [
                        'heading' => 'The steps',
                        'steps' => [
                            '**Basic Information:** photo, name, mobile number, blood group, spouse and children names.',
                            '**College Information:** cadet name, college, cadet number, house, College intake no and CCCL Life Member No.',
                            '**Address Information:** present and permanent address.',
                            '**Professional Information:** profession, organization, designation and so on.',
                            '**Additional Information:** Facebook, LinkedIn, WhatsApp and other details.',
                            '**Preview:** check everything, then submit it to the Admin.',
                        ],
                        'notes' => [
                            ['type' => 'warning', 'text' => 'The Admin does not see your application until you submit it. Saving alone is not enough.'],
                            ['type' => 'note', 'text' => 'Two people in the same college cannot have the same cadet number. If you see "already registered", open a ticket in Help & Support.'],
                            ['type' => 'tip', 'text' => 'A photo can be up to 5 MB.'],
                        ],
                        'shot' => ['file' => 'profile.jpg', 'caption' => 'My Profile'],
                    ],
                    [
                        'heading' => 'Privacy',
                        'text' => 'The **Privacy** tab of your profile lets you choose who sees your details: everyone, verified members, only your connections, or no one.',
                    ],
                ],
            ],
            [
                'id' => 'digital-id',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Digital Alumni ID',
                'intro' => 'Your digital membership card, which you can show at reunions and events.',
                'blocks' => [
                    [
                        'heading' => 'Using the card',
                        'steps' => [
                            'Open **Digital Alumni ID** from the left menu.',
                            'Scanning the QR code with a phone camera shows your college name, cadet name, cadet number, house and member number.',
                            'If a detail is wrong, fix it with **Edit profile**.',
                            'Click **Print / Save PDF** to print it or keep a PDF.',
                        ],
                        'shot' => ['file' => 'id-card.jpg', 'caption' => 'Digital Alumni ID'],
                    ],
                ],
            ],
            [
                'id' => 'directory',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Directory, My College and connections',
                'intro' => 'Find your batchmates and connect with them.',
                'blocks' => [
                    [
                        'heading' => 'Alumni Directory',
                        'steps' => [
                            'Open **Alumni Directory** and search by name, organization or designation.',
                            'Click **View Profile** to see the details.',
                            'Click **Connect** to send a connection request.',
                        ],
                        'shot' => ['file' => 'directory.jpg', 'caption' => 'Alumni Directory'],
                    ],
                    [
                        'heading' => 'My College',
                        'text' => '**My College** lists only the members of your own college. You can search by name, cadet name or cadet number.',
                        'shot' => ['file' => 'my-college.jpg', 'caption' => 'My College'],
                    ],
                    [
                        'heading' => 'My Connections',
                        'text' => 'In **My Connections** you can **Accept** incoming requests, cancel requests you sent, or **Remove** a connection.',
                    ],
                ],
            ],
            [
                'id' => 'events',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Reunions & Events',
                'intro' => 'Register online for upcoming reunions and gatherings.',
                'blocks' => [
                    [
                        'heading' => 'Registering',
                        'steps' => [
                            'In **Reunions & Events**, click **Event Details & RSVP** on an event.',
                            'If you are bringing guests, enter their name, relationship and age group.',
                            'Click **Confirm My Registration**.',
                            'Use **View Pass QR** to get your attendance pass, and show it at the gate.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'If you cannot attend, click **Cancel Registration**.'],
                        ],
                        'shot' => ['file' => 'events.jpg', 'caption' => 'Reunions & Events'],
                    ],
                ],
            ],
            [
                'id' => 'community',
                'group' => $group,
                'audience' => 'member',
                'title' => 'News, Gallery, Business and Mentorship',
                'intro' => 'Community news, photos, businesses and advice.',
                'blocks' => [
                    [
                        'heading' => 'News & Notices',
                        'text' => 'Read association notices and news. Use the category filter at the top to narrow the list.',
                    ],
                    [
                        'heading' => 'Gallery',
                        'text' => 'Browse Campus Life, Reunions and Events photos. You can filter by college, and **Load more** shows more photos.',
                        'shot' => ['file' => 'gallery.jpg', 'caption' => 'Gallery'],
                    ],
                    [
                        'heading' => 'Business Network',
                        'steps' => [
                            'Click **List Your Business in Directory**.',
                            'Enter the business details and click **Submit for Approval**.',
                            'It appears in the list after the Admin approves it.',
                        ],
                    ],
                    [
                        'heading' => 'Mentorship Hub',
                        'items' => [
                            'To give advice, enter your expertise and topics and click **Save Mentorship Settings**.',
                            'To get advice, click **Request Mentorship** and describe what you want to learn.',
                            '**Accept** or **Decline** the requests sent to you.',
                        ],
                    ],
                ],
            ],
            [
                'id' => 'support',
                'group' => $group,
                'audience' => 'member',
                'title' => 'Help & Support',
                'intro' => 'If you have a problem or a question, open a ticket. The committee replies there.',
                'blocks' => [
                    [
                        'heading' => 'New ticket',
                        'steps' => [
                            'In **Help & Support**, click **Create Support Ticket**.',
                            'Choose a category, then write a subject and describe the problem.',
                            'Attach images if needed (up to 5, 2 MB each, JPG, PNG or WebP).',
                            'Submit it. Use **View Ticket** in the list to read replies and answer.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'A resolved ticket with no reply for 7 days is closed automatically. You cannot reply to a closed ticket; open a new one instead.'],
                        ],
                        'shot' => ['file' => 'tickets.jpg', 'caption' => 'Help & Support'],
                    ],
                    [
                        'heading' => 'Notifications',
                        'text' => 'You get a notification on the bell icon when a ticket gets a reply or its status changes. Click it to go straight to the ticket.',
                    ],
                ],
            ],
        ];
    }

    /**
     * @return list<Section>
     */
    private static function adminPanel(): array
    {
        $group = 'Admin Panel';

        return [
            [
                'id' => 'admin-dashboard',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Admin Dashboard',
                'intro' => 'Totals for members, applications, events and more in one place. The options in the left menu depend on your role.',
                'blocks' => [
                    [
                        'heading' => 'Dashboard',
                        'shot' => ['file' => 'admin-dashboard.jpg', 'caption' => 'Admin Dashboard'],
                    ],
                ],
            ],
            [
                'id' => 'admin-members',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Members',
                'intro' => 'List members, correct their details, delete and restore them.',
                'blocks' => [
                    [
                        'heading' => 'Viewing and editing',
                        'steps' => [
                            'In **Members**, find a member with the search box or filters.',
                            'View or edit the profile from the actions menu.',
                            'Correct the details step by step and save.',
                        ],
                        'notes' => [
                            ['type' => 'tip', 'text' => '**Register Member** adds a new member, and **Export CSV** downloads the list.'],
                        ],
                        'shot' => ['file' => 'admin-members.jpg', 'caption' => 'Members'],
                    ],
                    [
                        'heading' => 'Delete and restore',
                        'steps' => [
                            'Choose **Delete Member** from the actions menu and confirm.',
                            'To bring a member back, open **View deleted members** and click **Restore**.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'Only a Super Admin or Association Admin can delete or restore. You cannot delete yourself or another staff account.'],
                        ],
                    ],
                ],
            ],
            [
                'id' => 'admin-applications',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Applications',
                'intro' => 'When a member submits their profile, the application arrives here.',
                'blocks' => [
                    [
                        'heading' => 'Deciding an application',
                        'steps' => [
                            'In **Applications**, click **Inspect** next to the application.',
                            'Check the college, cadet number and reference.',
                            'Under **Review Decision**, choose **Approve Application**, **Mark Under Review**, **Request Additional Info** or **Reject Application**.',
                            'Add a note if needed and click **Submit Decision**.',
                        ],
                        'notes' => [
                            ['type' => 'warning', 'text' => 'Do not approve an application from the form alone. Confirm it with the college intake coordinator.'],
                        ],
                        'shot' => ['file' => 'admin-applications.jpg', 'caption' => 'Membership Applications'],
                    ],
                ],
            ],
            [
                'id' => 'admin-colleges',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Cadet Colleges',
                'intro' => 'The colleges shown on the website and offered in member profiles.',
                'blocks' => [
                    [
                        'heading' => 'Adding or editing a college',
                        'steps' => [
                            'Open **Cadet Colleges** and click **Add Cadet College**, or edit a college in the list.',
                            'Fill in the basics and the intake details.',
                            'Add the logo, the main picture and the houses (**Add house**).',
                            'Click **Save College** (or **Update College**).',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'Save a new college first, then add its house photos.'],
                        ],
                        'shot' => ['file' => 'admin-colleges.jpg', 'caption' => 'Cadet Colleges'],
                    ],
                ],
            ],
            [
                'id' => 'admin-professions',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Professions',
                'intro' => 'The profession categories members choose from, also shown on the home page.',
                'blocks' => [
                    [
                        'heading' => 'Managing categories',
                        'steps' => [
                            'Open **Professions** and click **Add Profession**, or edit one from the list.',
                            'Enter the name, display order, description and icon.',
                            'Click **Save Profession**.',
                        ],
                        'shot' => ['file' => 'admin-professions.jpg', 'caption' => 'Profession Categories'],
                    ],
                ],
            ],
            [
                'id' => 'admin-committees',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Committees',
                'intro' => 'Leadership and executive committees of the association.',
                'blocks' => [
                    [
                        'heading' => 'Creating a committee',
                        'steps' => [
                            'Open **Committees** and click **Create Committee**.',
                            'Enter its name, responsibilities and term dates, then click **Save Committee**.',
                            'Use **Assign Member** to choose a member and their position, then **Confirm Appointment**.',
                        ],
                        'shot' => ['file' => 'admin-committees.jpg', 'caption' => 'Committees'],
                    ],
                ],
            ],
            [
                'id' => 'admin-events',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Events & Reunions',
                'intro' => 'Create events, publish them and check people in.',
                'blocks' => [
                    [
                        'heading' => 'Creating an event',
                        'steps' => [
                            'Click **Create New Event**.',
                            'Set the dates, venue, capacity, fee and who may register.',
                            'Click **Save Event Draft**.',
                            'Publish it from the actions menu in the list.',
                        ],
                        'shot' => ['file' => 'admin-events.jpg', 'caption' => 'Events & Reunions'],
                    ],
                    [
                        'heading' => 'Check-in',
                        'steps' => [
                            'Choose **Check-in & Attendees** from the actions menu.',
                            'Enter the QR pass token and click **Validate & Check In**, or check the person in from the list.',
                        ],
                    ],
                ],
            ],
            [
                'id' => 'admin-articles',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'News & Notices',
                'intro' => 'Write and publish announcements.',
                'blocks' => [
                    [
                        'heading' => 'Writing an article',
                        'steps' => [
                            'Open **News & Notices** and click **Compose Article**.',
                            'Enter the title, category, picture, summary and text.',
                            'Choose **Save as Draft**, **Submit for Editorial Review** or **Publish Immediately**, then save.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => '**Edit Article** and **Delete Article** are in the actions menu of each row.'],
                        ],
                        'shot' => ['file' => 'admin-articles.jpg', 'caption' => 'News & Notices'],
                    ],
                ],
            ],
            [
                'id' => 'admin-business',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Business Directory',
                'intro' => 'Businesses submitted by members, or added by an admin.',
                'blocks' => [
                    [
                        'heading' => 'Reviewing a business',
                        'steps' => [
                            'Open **Business Directory**. **Add Business** creates a listing yourself.',
                            'Check the details of a pending business.',
                            'Approve or reject it from the actions menu. You can also edit it or mark it as featured.',
                        ],
                        'shot' => ['file' => 'admin-businesses.jpg', 'caption' => 'Business Directory'],
                    ],
                ],
            ],
            [
                'id' => 'admin-initiatives',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Initiatives',
                'intro' => 'Welfare, scholarship, medical and emergency programmes.',
                'blocks' => [
                    [
                        'heading' => 'Launching an initiative',
                        'steps' => [
                            'Open **Initiatives** and click **New Initiative**.',
                            'Enter the details, choose the category and save.',
                        ],
                        'shot' => ['file' => 'admin-initiatives.jpg', 'caption' => 'Initiatives'],
                    ],
                ],
            ],
            [
                'id' => 'admin-tickets',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Support Tickets',
                'intro' => 'Answer the questions and problems members send.',
                'blocks' => [
                    [
                        'heading' => 'Replying to a ticket',
                        'steps' => [
                            'In **Support Tickets**, click **View Ticket**. The member\'s college and cadet details are shown beside it.',
                            'Write a reply and send it.',
                            'When the work is done, set the status to **Resolved**.',
                        ],
                        'notes' => [
                            ['type' => 'warning', 'text' => 'A reply marked **Internal note** is hidden from the member. Without that tick the member receives it.'],
                        ],
                        'shot' => ['file' => 'admin-tickets.jpg', 'caption' => 'Support Tickets'],
                    ],
                ],
            ],
            [
                'id' => 'admin-hero',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Hero & Banners',
                'intro' => 'The top of the home page and the banners of the inner pages.',
                'blocks' => [
                    [
                        'heading' => 'Editing the hero',
                        'items' => [
                            '**Hero Slideshow:** add, edit or remove slides with **Add Hero Slide**.',
                            '**Hero Copy & CTAs:** the headline and buttons, saved with **Save Hero Copy**.',
                            '**Inner Page Banners:** choose a picture and click **Update Banner**.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'Only a Super Admin or Association Admin can open the Website & CMS text pages.'],
                        ],
                        'shot' => ['file' => 'admin-hero.jpg', 'caption' => 'Hero & Banners'],
                    ],
                ],
            ],
            [
                'id' => 'admin-sections',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Landing Sections',
                'intro' => 'The content blocks of the public website.',
                'blocks' => [
                    [
                        'heading' => 'The tabs',
                        'items' => [
                            '**About** and **Timeline:** the about text and the milestones.',
                            '**FAQ:** add, edit and order questions.',
                            '**Welfare Figures** and **Reunion Banner:** the numbers and the reunion announcement.',
                            '**Footer & Social:** footer text and social links.',
                            '**Show / Hide Sections:** choose which blocks appear.',
                            '**Contact Inquiries:** messages sent from the contact page.',
                        ],
                        'shot' => ['file' => 'admin-sections.jpg', 'caption' => 'Landing Sections'],
                    ],
                ],
            ],
            [
                'id' => 'admin-gallery',
                'group' => $group,
                'audience' => 'gallery',
                'title' => 'Campus Gallery and Our Story Photos',
                'intro' => 'Add and manage the photos on the website. A college admin sees and changes only their own college\'s photos.',
                'blocks' => [
                    [
                        'heading' => 'Adding a photo',
                        'steps' => [
                            'Open **Campus Gallery** or **Our Story Photos**.',
                            'Click **Upload Photo** in Campus Gallery (**Add Photo** in Our Story), choose the picture, then enter the title, college and category.',
                            'Keep **Show on the website** on and save.',
                        ],
                        'notes' => [
                            ['type' => 'note', 'text' => 'Campus Gallery holds up to 10 photos per college. Each photo can be up to 5 MB.'],
                        ],
                        'shot' => ['file' => 'admin-gallery.jpg', 'caption' => 'Campus Gallery'],
                    ],
                ],
            ],
            [
                'id' => 'admin-users',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Users',
                'intro' => 'Sign-in accounts and the roles they hold.',
                'blocks' => [
                    [
                        'heading' => 'Managing accounts',
                        'steps' => [
                            'Open **Users** and search for an account.',
                            'Click **Create User** to add one.',
                            'Assign roles and click **Save Role Assignments**.',
                            'Activate or deactivate an account from its actions menu.',
                        ],
                        'notes' => [
                            ['type' => 'warning', 'text' => 'Only give a staff role to someone who needs it. A wrong role can expose other people\'s personal details.'],
                        ],
                        'shot' => ['file' => 'admin-users.jpg', 'caption' => 'Users'],
                    ],
                ],
            ],
            [
                'id' => 'admin-roles',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Roles & Permissions',
                'intro' => 'What each role is allowed to do.',
                'blocks' => [
                    [
                        'heading' => 'Editing a role',
                        'steps' => [
                            'Open **Roles & Permissions**.',
                            'Click **Create Role**, or edit a role in the list.',
                            'Tick the permissions and save.',
                        ],
                        'shot' => ['file' => 'admin-roles.jpg', 'caption' => 'Roles & Permissions'],
                    ],
                ],
            ],
            [
                'id' => 'admin-reports',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Reports',
                'intro' => 'Summaries taken from the current data.',
                'blocks' => [
                    [
                        'heading' => 'Reading and downloading',
                        'text' => '**Reports** shows membership, verification, college and event figures. Download them with **Export College Report (CSV)** or **Full Member Roll (CSV)**.',
                        'shot' => ['file' => 'admin-reports.jpg', 'caption' => 'Reports'],
                    ],
                ],
            ],
            [
                'id' => 'admin-audit',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Audit Logs',
                'intro' => 'A history of administrative actions.',
                'blocks' => [
                    [
                        'heading' => 'Looking something up',
                        'text' => '**Audit Logs** shows the time, action, module, person, record and IP address. Filter by module to narrow the list.',
                        'shot' => ['file' => 'admin-audit-logs.jpg', 'caption' => 'Audit Logs'],
                    ],
                ],
            ],
            [
                'id' => 'admin-settings',
                'group' => $group,
                'audience' => 'admin',
                'title' => 'Website Settings',
                'intro' => 'Name, contact details and registration control.',
                'blocks' => [
                    [
                        'heading' => 'Changing settings',
                        'steps' => [
                            'Open **Website Settings**.',
                            'Update the platform name, tagline, contact email, phone and address.',
                            'Switch public registration on or off if needed.',
                            'Click **Save Configuration**.',
                        ],
                        'shot' => ['file' => 'admin-settings.jpg', 'caption' => 'Website Settings'],
                    ],
                ],
            ],
        ];
    }
}
