<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Member;
use App\Http\Controllers\Public;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Portal
Route::get('/', [Public\HomeController::class, 'index'])->name('home');
Route::get('/about', [Public\MarketingPageController::class, 'about'])->name('about');
Route::get('/colleges', [Public\MarketingPageController::class, 'colleges'])->name('colleges');
Route::get('/committee', [Public\MarketingPageController::class, 'committee'])->name('committee');
Route::get('/welfare', [Public\MarketingPageController::class, 'welfare'])->name('welfare');
Route::get('/gallery', [Public\MarketingPageController::class, 'gallery'])->name('gallery');
Route::get('/contact', [Public\MarketingPageController::class, 'contact'])->name('contact');
Route::get('/news', [Public\ArticleController::class, 'index'])->name('news.index');
Route::get('/news/{slug}', [Public\ArticleController::class, 'show'])->name('news.show');
Route::get('/register-alumni', [Public\RegistrationController::class, 'create'])->name('register.alumni');
Route::post('/register-alumni', [Public\RegistrationController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('register.alumni.store');
Route::post('/register-alumni/check-email', [Public\RegistrationController::class, 'checkEmail'])
    ->middleware('throttle:20,1')
    ->name('register.alumni.check-email');
Route::post('/contact', [Public\ContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

// The user manual, like its screenshots, is for signed-in users only.
Route::middleware('auth')->group(function () {
    Route::get('/user-manual', [Public\UserManualController::class, 'index'])->name('user-manual');
    Route::get('/user-manual/shots/{file}', [Public\UserManualController::class, 'shot'])
        ->where('file', '[a-z0-9-]+\.jpg')
        ->name('user-manual.shot');
});

// The directory is for authenticated members only; guests are sent to login first.
Route::middleware(['auth'])->group(function () {
    Route::get('/directory', fn (Request $r) => redirect()->route('member.directory.index', $r->query()))->name('directory.public');
    Route::get('/directory/{id}', fn (int $id) => redirect()->route('member.directory.show', $id))->whereNumber('id')->name('directory.public.show');
});

// Smart Dashboard Redirection
Route::middleware(['auth'])->get('/dashboard', function () {
    $user = auth()->user();
    if ($user->isCollegeGalleryAdmin()) {
        return redirect()->route('admin.gallery.index');
    }

    if ($user->hasAnyRole(['super_admin', 'association_admin', 'membership_manager', 'membership_reviewer', 'event_manager', 'content_editor', 'content_publisher'])) {
        return redirect()->route('admin.dashboard');
    }

    return redirect()->route('member.dashboard');
})->name('dashboard');

// Member Portal Routes
Route::middleware(['auth'])->prefix('member')->name('member.')->group(function () {
    Route::get('/dashboard', [Member\DashboardController::class, 'index'])->name('dashboard');
    Route::get('/profile', [Member\ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profile', [Member\ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/photo', [Member\ProfileController::class, 'updatePhoto'])->name('profile.photo');
    Route::put('/profile/cadet', [Member\ProfileController::class, 'updateCadet'])->name('profile.cadet');
    Route::post('/profile/submit', [Member\ProfileController::class, 'submit'])->name('profile.submit');
    Route::put('/privacy', [Member\ProfileController::class, 'updatePrivacy'])->name('privacy.update');

    Route::get('/tickets', [Member\TicketController::class, 'index'])->name('tickets.index');
    Route::post('/tickets', [Member\TicketController::class, 'store'])->name('tickets.store');
    Route::get('/tickets/{id}', [Member\TicketController::class, 'show'])->name('tickets.show');
    Route::post('/tickets/{id}/reply', [Member\TicketController::class, 'reply'])->name('tickets.reply');
    Route::get('/tickets/{id}/attachments/{message}/{index}', [Member\TicketController::class, 'attachment'])->whereNumber(['id', 'message', 'index'])->name('tickets.attachment');

    // Everything else opens once the member's profile has the essential details.
    Route::middleware('profile.complete')->group(function () {
        Route::get('/id-card', [Member\IdCardController::class, 'show'])->name('id_card');

        Route::get('/my-college', [Member\DirectoryController::class, 'myCollege'])->name('my_college');

        Route::get('/directory', [Member\DirectoryController::class, 'index'])->name('directory.index');
        Route::get('/directory/{id}', [Member\DirectoryController::class, 'show'])->name('directory.show');

        Route::get('/connections', [Member\ConnectionController::class, 'index'])->name('connections.index');
        Route::post('/connections/{memberId}/send', [Member\ConnectionController::class, 'send'])->name('connections.send');
        Route::put('/connections/{id}/accept', [Member\ConnectionController::class, 'accept'])->name('connections.accept');
        Route::put('/connections/{id}/reject', [Member\ConnectionController::class, 'reject'])->name('connections.reject');
        Route::delete('/connections/{id}', [Member\ConnectionController::class, 'remove'])->name('connections.remove');

        Route::get('/events', [Member\EventController::class, 'index'])->name('events.index');
        Route::get('/events/{slug}', [Member\EventController::class, 'show'])->name('events.show');
        Route::post('/events/{id}/register', [Member\EventController::class, 'register'])->name('events.register');
        Route::delete('/events/{registrationId}/cancel', [Member\EventController::class, 'cancel'])->name('events.cancel');

        Route::get('/articles', [Member\ArticleController::class, 'index'])->name('articles.index');
        Route::get('/articles/{slug}', [Member\ArticleController::class, 'show'])->name('articles.show');
        Route::get('/gallery', [Member\GalleryController::class, 'index'])->name('gallery.index');

        Route::get('/businesses', [Member\BusinessController::class, 'index'])->name('businesses.index');
        Route::post('/businesses', [Member\BusinessController::class, 'store'])->name('businesses.store');

        Route::get('/mentorship', [Member\MentorshipController::class, 'index'])->name('mentorship.index');
        Route::post('/mentorship/profile', [Member\MentorshipController::class, 'updateProfile'])->name('mentorship.profile');
        Route::post('/mentorship/request', [Member\MentorshipController::class, 'sendRequest'])->name('mentorship.request');
        Route::put('/mentorship/respond/{id}', [Member\MentorshipController::class, 'respond'])->name('mentorship.respond');

        Route::get('/notifications', [Member\NotificationController::class, 'index'])->name('notifications.index');
        Route::put('/notifications/{id}/read', [Member\NotificationController::class, 'markAsRead'])->name('notifications.read');
        Route::post('/notifications/{id}/open', [Member\NotificationController::class, 'open'])->name('notifications.open');
        Route::post('/notifications/read-all', [Member\NotificationController::class, 'markAllAsRead'])->name('notifications.read_all');

        Route::get('/favorites', [Member\FavoriteController::class, 'index'])->name('favorites.index');
        Route::post('/favorites/toggle', [Member\FavoriteController::class, 'toggle'])->name('favorites.toggle');
    });
});

// Photos: full admins manage every one, college admins only their own college's (see the controllers).
Route::middleware(['auth', 'role_or_permission:super_admin|gallery.manage|college_admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/gallery', [Admin\GalleryController::class, 'index'])->name('gallery.index');
        Route::post('/gallery', [Admin\GalleryController::class, 'store'])->name('gallery.store');
        Route::post('/gallery/{id}', [Admin\GalleryController::class, 'update'])->name('gallery.update');
        Route::delete('/gallery/{id}', [Admin\GalleryController::class, 'destroy'])->name('gallery.destroy');

        Route::get('/story-photos', [Admin\StoryPhotoController::class, 'index'])->name('story-photos.index');
        Route::post('/story-photos', [Admin\StoryPhotoController::class, 'store'])->name('story-photos.store');
        Route::post('/story-photos/{id}', [Admin\StoryPhotoController::class, 'update'])->name('story-photos.update');
        Route::delete('/story-photos/{id}', [Admin\StoryPhotoController::class, 'destroy'])->name('story-photos.destroy');
    });

// Admin Panel Routes
// admin.access opens the panel; each page then needs its own permission.
$can = fn (string ...$permissions): string => 'role_or_permission:super_admin|'.implode('|', $permissions);
// Accounts, roles, settings and website content stay with the top administrators.
$topAdmins = 'role:super_admin|association_admin';

Route::middleware(['auth', 'role_or_permission:super_admin|admin.access'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () use ($can, $topAdmins) {
        Route::get('/dashboard', [Admin\DashboardController::class, 'index'])->name('dashboard');

        // Members
        Route::get('/members', [Admin\MemberController::class, 'index'])->name('members.index')->middleware($can('members.view_all'));
        Route::post('/members', [Admin\MemberController::class, 'store'])->name('members.store')->middleware($can('members.create'));
        Route::get('/members/export', [Admin\MemberController::class, 'export'])->name('members.export')->middleware($can('members.export'));
        Route::get('/members/{id}/edit', [Admin\MemberController::class, 'edit'])->name('members.edit')->middleware($can('members.edit'));
        Route::get('/members/{id}', [Admin\MemberController::class, 'show'])->name('members.show')->middleware($can('members.view_all'));
        Route::put('/members/{id}', [Admin\MemberController::class, 'update'])->name('members.update')->middleware($can('members.edit'));
        Route::delete('/members/{id}', [Admin\MemberController::class, 'destroy'])->name('members.destroy')->middleware($topAdmins);
        Route::post('/members/{id}/restore', [Admin\MemberController::class, 'restore'])->name('members.restore')->middleware($topAdmins);
        Route::post('/members/{id}/photo', [Admin\MemberController::class, 'uploadPhoto'])->name('members.photo.upload')->middleware($can('members.edit'));
        Route::delete('/members/{id}/photo', [Admin\MemberController::class, 'removePhoto'])->name('members.photo.remove')->middleware($can('members.edit'));
        Route::post('/members/{id}/approve', [Admin\MemberController::class, 'approve'])->name('members.approve')->middleware($can('members.approve'));
        Route::post('/members/{id}/verify', [Admin\MemberController::class, 'verify'])->name('members.verify')->middleware($can('members.verify'));
        Route::post('/members/{id}/suspend', [Admin\MemberController::class, 'suspend'])->name('members.suspend')->middleware($can('members.suspend'));
        Route::post('/members/{id}/reactivate', [Admin\MemberController::class, 'reactivate'])->name('members.reactivate')->middleware($can('members.suspend'));
        Route::post('/members/{id}/assign-code', [Admin\MemberController::class, 'assignCode'])->name('members.assign_code')->middleware($can('members.edit'));

        // Membership Applications
        Route::get('/applications', [Admin\ApplicationController::class, 'index'])->name('applications.index')->middleware($can('applications.view'));
        Route::get('/applications/{id}', [Admin\ApplicationController::class, 'show'])->name('applications.show')->middleware($can('applications.view'));
        Route::post('/applications/{id}/decide', [Admin\ApplicationController::class, 'decide'])->name('applications.decide')->middleware($can('applications.review', 'applications.decide'));

        // Colleges
        Route::get('/colleges', [Admin\CollegeController::class, 'index'])->name('colleges.index')->middleware($can('colleges.manage'));
        Route::get('/colleges/create', [Admin\CollegeController::class, 'create'])->name('colleges.create')->middleware($can('colleges.manage'));
        Route::post('/colleges', [Admin\CollegeController::class, 'store'])->name('colleges.store')->middleware($can('colleges.manage'));
        Route::get('/colleges/{id}/edit', [Admin\CollegeController::class, 'edit'])->name('colleges.edit')->middleware($can('colleges.manage'));
        Route::put('/colleges/{id}', [Admin\CollegeController::class, 'update'])->name('colleges.update')->middleware($can('colleges.manage'));
        Route::delete('/colleges/{id}', [Admin\CollegeController::class, 'destroy'])->name('colleges.destroy')->middleware($can('colleges.manage'));
        Route::post('/colleges/{id}/toggle', [Admin\CollegeController::class, 'toggleParticipation'])->name('colleges.toggle')->middleware($can('colleges.manage'));
        Route::post('/colleges/{id}/logo', [Admin\CollegeController::class, 'uploadLogo'])->name('colleges.logo')->middleware($can('colleges.manage'));
        Route::delete('/colleges/{id}/logo', [Admin\CollegeController::class, 'removeLogo'])->name('colleges.logo.remove')->middleware($can('colleges.manage'));
        Route::post('/colleges/{id}/cover', [Admin\CollegeController::class, 'uploadCover'])->name('colleges.cover')->middleware($can('colleges.manage'));
        Route::delete('/colleges/{id}/cover', [Admin\CollegeController::class, 'removeCover'])->name('colleges.cover.remove')->middleware($can('colleges.manage'));
        Route::post('/colleges/{id}/houses/{houseId}/photo', [Admin\CollegeController::class, 'uploadHousePhoto'])->name('colleges.houses.photo')->middleware($can('colleges.manage'));
        Route::delete('/colleges/{id}/houses/{houseId}/photo', [Admin\CollegeController::class, 'removeHousePhoto'])->name('colleges.houses.photo.remove')->middleware($can('colleges.manage'));

        // Profession categories (master data)
        Route::get('/professions', [Admin\ProfessionController::class, 'index'])->name('professions.index')->middleware($can('colleges.manage'));
        Route::get('/professions/create', [Admin\ProfessionController::class, 'create'])->name('professions.create')->middleware($can('colleges.manage'));
        Route::post('/professions', [Admin\ProfessionController::class, 'store'])->name('professions.store')->middleware($can('colleges.manage'));
        Route::get('/professions/{id}/edit', [Admin\ProfessionController::class, 'edit'])->name('professions.edit')->middleware($can('colleges.manage'));
        Route::put('/professions/{id}', [Admin\ProfessionController::class, 'update'])->name('professions.update')->middleware($can('colleges.manage'));
        Route::delete('/professions/{id}', [Admin\ProfessionController::class, 'destroy'])->name('professions.destroy')->middleware($can('colleges.manage'));

        // Leadership & Committees
        Route::get('/committees', [Admin\CommitteeController::class, 'index'])->name('committees.index')->middleware($can('committees.manage'));
        Route::post('/committees', [Admin\CommitteeController::class, 'store'])->name('committees.store')->middleware($can('committees.manage'));
        Route::post('/committees/{id}/members', [Admin\CommitteeController::class, 'assignMember'])->name('committees.assign_member')->middleware($can('committees.manage'));
        Route::delete('/committees/members/{id}', [Admin\CommitteeController::class, 'removeMember'])->name('committees.remove_member')->middleware($can('committees.manage'));

        // Events
        Route::get('/events', [Admin\EventController::class, 'index'])->name('events.index')->middleware($can('events.view'));
        Route::get('/events/create', [Admin\EventController::class, 'create'])->name('events.create')->middleware($can('events.manage'));
        Route::post('/events', [Admin\EventController::class, 'store'])->name('events.store')->middleware($can('events.manage'));
        Route::get('/events/{id}/edit', [Admin\EventController::class, 'edit'])->name('events.edit')->middleware($can('events.manage'));
        Route::put('/events/{id}', [Admin\EventController::class, 'update'])->name('events.update')->middleware($can('events.manage'));
        Route::post('/events/{id}/publish', [Admin\EventController::class, 'publish'])->name('events.publish')->middleware($can('events.publish'));
        Route::get('/events/{id}/registrations', [Admin\EventController::class, 'registrations'])->name('events.registrations')->middleware($can('events.view'));
        Route::post('/events/checkin', [Admin\EventController::class, 'checkin'])->name('events.checkin')->middleware($can('events.checkin'));

        // Articles & News
        Route::get('/articles', [Admin\ArticleController::class, 'index'])->name('articles.index')->middleware($can('articles.view'));
        Route::get('/articles/create', [Admin\ArticleController::class, 'create'])->name('articles.create')->middleware($can('articles.create'));
        Route::post('/articles/categories', [Admin\ArticleCategoryController::class, 'store'])->name('articles.categories.store')->middleware($can('articles.edit'));
        Route::put('/articles/categories/{id}', [Admin\ArticleCategoryController::class, 'update'])->name('articles.categories.update')->middleware($can('articles.edit'));
        Route::delete('/articles/categories/{id}', [Admin\ArticleCategoryController::class, 'destroy'])->name('articles.categories.destroy')->middleware($can('articles.edit'));
        Route::post('/articles', [Admin\ArticleController::class, 'store'])->name('articles.store')->middleware($can('articles.create'));
        Route::get('/articles/{id}/edit', [Admin\ArticleController::class, 'edit'])->name('articles.edit')->middleware($can('articles.edit'));
        Route::put('/articles/{id}', [Admin\ArticleController::class, 'update'])->name('articles.update')->middleware($can('articles.edit'));
        Route::post('/articles/{id}/publish', [Admin\ArticleController::class, 'publish'])->name('articles.publish')->middleware($can('articles.publish'));
        Route::delete('/articles/{id}', [Admin\ArticleController::class, 'destroy'])->name('articles.destroy')->middleware($can('articles.publish'));

        // Businesses
        Route::get('/businesses', [Admin\BusinessController::class, 'index'])->name('businesses.index')->middleware($can('businesses.view'));
        Route::get('/businesses/create', [Admin\BusinessController::class, 'create'])->name('businesses.create')->middleware($can('businesses.moderate'));
        Route::post('/businesses', [Admin\BusinessController::class, 'store'])->name('businesses.store')->middleware($can('businesses.moderate'));
        Route::get('/businesses/{id}/edit', [Admin\BusinessController::class, 'edit'])->name('businesses.edit')->middleware($can('businesses.moderate'));
        Route::put('/businesses/{id}', [Admin\BusinessController::class, 'update'])->name('businesses.update')->middleware($can('businesses.moderate'));
        Route::post('/businesses/{id}/verify', [Admin\BusinessController::class, 'verify'])->name('businesses.verify')->middleware($can('businesses.verify'));
        Route::post('/businesses/{id}/reject', [Admin\BusinessController::class, 'reject'])->name('businesses.reject')->middleware($can('businesses.verify'));
        Route::post('/businesses/{id}/feature', [Admin\BusinessController::class, 'toggleFeatured'])->name('businesses.feature')->middleware($can('businesses.moderate'));

        // Initiatives
        Route::get('/initiatives', [Admin\InitiativeController::class, 'index'])->name('initiatives.index')->middleware($can('initiatives.manage'));
        Route::post('/initiatives', [Admin\InitiativeController::class, 'store'])->name('initiatives.store')->middleware($can('initiatives.manage'));

        // The signed-in admin's own notifications
        Route::get('/notifications', [Member\NotificationController::class, 'index'])->name('notifications.index');
        Route::put('/notifications/{id}/read', [Member\NotificationController::class, 'markAsRead'])->name('notifications.read');
        Route::post('/notifications/{id}/open', [Member\NotificationController::class, 'open'])->name('notifications.open');
        Route::post('/notifications/read-all', [Member\NotificationController::class, 'markAllAsRead'])->name('notifications.read_all');

        // Tickets
        Route::get('/tickets', [Admin\TicketController::class, 'index'])->name('tickets.index')->middleware($can('tickets.manage', 'tickets.reply'));
        Route::post('/tickets', [Admin\TicketController::class, 'store'])->name('tickets.store')->middleware($can('tickets.manage'));
        Route::get('/tickets/{id}', [Admin\TicketController::class, 'show'])->name('tickets.show')->middleware($can('tickets.manage', 'tickets.reply'));
        Route::post('/tickets/{id}/reply', [Admin\TicketController::class, 'reply'])->name('tickets.reply')->middleware($can('tickets.manage', 'tickets.reply'));
        Route::get('/tickets/{id}/attachments/{message}/{index}', [Admin\TicketController::class, 'attachment'])->whereNumber(['id', 'message', 'index'])->name('tickets.attachment')->middleware($can('tickets.manage', 'tickets.reply'));
        Route::put('/tickets/{id}/status', [Admin\TicketController::class, 'updateStatus'])->name('tickets.status')->middleware($can('tickets.manage'));

        // Audit Logs, Reports, Roles, Settings
        Route::get('/audit-logs', [Admin\AuditLogController::class, 'index'])->name('audit_logs.index')->middleware($can('audit.view'));
        Route::get('/reports', [Admin\ReportController::class, 'index'])->name('reports.index')->middleware($can('reports.view'));
        Route::get('/reports/download/{type}', [Admin\ReportController::class, 'download'])->name('reports.download')->middleware($can('reports.export'));
        // Users, Roles & Settings
        Route::get('/users', [Admin\UserController::class, 'index'])->name('users.index')->middleware($topAdmins);
        Route::post('/users', [Admin\UserController::class, 'store'])->name('users.store')->middleware($topAdmins);
        Route::post('/users/{userId}/roles', [Admin\UserController::class, 'assignRoles'])->name('users.assign_roles')->middleware($topAdmins);
        Route::post('/users/{userId}/toggle-status', [Admin\UserController::class, 'toggleStatus'])->name('users.toggle_status')->middleware($topAdmins);

        Route::get('/roles', [Admin\RoleController::class, 'index'])->name('roles.index')->middleware($topAdmins);
        Route::post('/roles', [Admin\RoleController::class, 'store'])->name('roles.store')->middleware($topAdmins);
        Route::put('/roles/{roleId}', [Admin\RoleController::class, 'update'])->name('roles.update')->middleware($topAdmins);
        Route::delete('/roles/{roleId}', [Admin\RoleController::class, 'destroy'])->name('roles.destroy')->middleware($topAdmins);
        Route::get('/settings', [Admin\SettingController::class, 'index'])->name('settings.index')->middleware($topAdmins);
        Route::put('/settings', [Admin\SettingController::class, 'update'])->name('settings.update')->middleware($topAdmins);

        // Website & CMS
        Route::get('/cms/hero', [Admin\CmsHeroController::class, 'index'])->name('cms.hero')->middleware($topAdmins);
        Route::put('/cms/hero/config', [Admin\CmsHeroController::class, 'updateConfig'])->name('cms.hero.config')->middleware($topAdmins);
        Route::post('/cms/hero/slides', [Admin\CmsHeroController::class, 'storeSlide'])->name('cms.hero.slides.store')->middleware($topAdmins);
        Route::post('/cms/hero/slides/{id}', [Admin\CmsHeroController::class, 'updateSlide'])->name('cms.hero.slides.update')->middleware($topAdmins);
        Route::delete('/cms/hero/slides/{id}', [Admin\CmsHeroController::class, 'destroySlide'])->name('cms.hero.slides.destroy')->middleware($topAdmins);
        Route::post('/cms/hero/banners', [Admin\CmsHeroController::class, 'updateBanners'])->name('cms.hero.banners')->middleware($topAdmins);

        Route::get('/cms/sections', [Admin\CmsSectionController::class, 'index'])->name('cms.sections')->middleware($topAdmins);
        Route::post('/cms/sections/config', [Admin\CmsSectionController::class, 'updateSection'])->name('cms.sections.config')->middleware($topAdmins);
        Route::post('/cms/sections/milestones', [Admin\CmsSectionController::class, 'storeMilestone'])->name('cms.sections.milestones.store')->middleware($topAdmins);
        Route::put('/cms/sections/milestones/{id}', [Admin\CmsSectionController::class, 'updateMilestone'])->name('cms.sections.milestones.update')->middleware($topAdmins);
        Route::delete('/cms/sections/milestones/{id}', [Admin\CmsSectionController::class, 'destroyMilestone'])->name('cms.sections.milestones.destroy')->middleware($topAdmins);
        Route::put('/cms/sections/inquiries/{id}', [Admin\CmsSectionController::class, 'updateInquiry'])->name('cms.sections.inquiries.update')->middleware($topAdmins);
    });

require __DIR__.'/settings.php';
