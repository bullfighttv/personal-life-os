import type { Tables } from '@/types/database'
import { addDaysToIso, getSaturdayWeekStart, getZonedDateParts } from './jalali'

export interface LifeOsState {
  profile: Tables<'profiles'>
  preferences: Tables<'user_preferences'>
  modules: Tables<'modules'>[]
  tasks: Tables<'tasks'>[]
  events: Tables<'events'>[]
  weeklySchedules: Tables<'weekly_schedules'>[]
  goals: Tables<'goals'>[]
  habits: Tables<'habits'>[]
  dailyCheckin: Tables<'daily_checkins'>
  notifications: Tables<'notifications'>[]
  notificationSettings: Tables<'notification_settings'>
  moduleEntries: Tables<'module_entries'>[]
}

export function createDemoState(userId = 'demo-user'): LifeOsState {
  const now = new Date()
  const tz = 'Asia/Tehran'
  const todayIso = getZonedDateParts(now, tz).isoDate
  const weekStart = getSaturdayWeekStart(now, tz)
  const inTwoHours = new Date(now.getTime() + 2 * 3600 * 1000)
  const inThreeHours = new Date(now.getTime() + 3 * 3600 * 1000)
  const tomorrowMorning = new Date(now.getTime() + 20 * 3600 * 1000)
  const tomorrowMorningEnd = new Date(tomorrowMorning.getTime() + 3600 * 1000)

  const isoNow = now.toISOString()

  return {
    profile: {
      id: userId,
      full_name: 'کاربر آزمایشی / Alex',
      word_of_year: 'STEADY',
      motto: 'آرام، پیوسته و متمرکز — Calm, steady execution',
      avatar_url: null,
      timezone: tz,
      created_at: isoNow,
      updated_at: isoNow,
    },
    preferences: {
      user_id: userId,
      theme: 'dark_cinematic',
      language: 'fa',
      calendar_system: 'jalali',
      timezone: tz,
      water_goal: 8,
      sleep_goal_hours: 7.5,
      move_goal_minutes: 30,
      updated_at: isoNow,
    },
    modules: [
      { id: 'm1', user_id: userId, slug: 'today', title_fa: 'برنامه امروز', title_en: "Today's Plan", category: 'core', enabled: true, position: 1, widget_size: 'lg', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm2', user_id: userId, slug: 'brain_dump', title_fa: 'تخلیه ذهن', title_en: 'Clear Your Head', category: 'core', enabled: true, position: 2, widget_size: 'md', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm3', user_id: userId, slug: 'habits', title_fa: 'عادت‌ها و وضعیت روزانه', title_en: 'Habits & Check-in', category: 'core', enabled: true, position: 3, widget_size: 'md', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm4', user_id: userId, slug: 'weekly', title_fa: 'برنامه‌ریز هفتگی', title_en: 'Weekly Planner', category: 'core', enabled: true, position: 4, widget_size: 'full', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm5', user_id: userId, slug: 'goals', title_fa: 'نقشه اهداف', title_en: 'Goals Map', category: 'goals', enabled: true, position: 5, widget_size: 'lg', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm6', user_id: userId, slug: 'year_dots', title_fa: 'نمای سال در یک نگاه', title_en: 'Year in Dots', category: 'core', enabled: true, position: 6, widget_size: 'full', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm7', user_id: userId, slug: 'fitness', title_fa: 'ورزش و تندرستی', title_en: 'Fitness & Athletics', category: 'fitness', enabled: true, position: 7, widget_size: 'md', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm8', user_id: userId, slug: 'law', title_fa: 'مطالعه حقوق', title_en: 'Law & Legal Study', category: 'law', enabled: true, position: 8, widget_size: 'md', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm9', user_id: userId, slug: 'content', title_fa: 'تولید محتوا', title_en: 'Content Studio', category: 'content', enabled: true, position: 9, widget_size: 'md', config: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'm10', user_id: userId, slug: 'finance', title_fa: 'مالی و بودجه', title_en: 'Finance & Cashflow', category: 'finance', enabled: true, position: 10, widget_size: 'md', config: {}, created_at: isoNow, updated_at: isoNow },
    ],
    tasks: [
      { id: 't1', user_id: userId, title: 'مطالعه فصل قراردادها — حقوق مدنی', notes: null, bucket: 'morning', module_slug: 'law', priority: 'high', completed: true, completed_at: isoNow, due_at: null, scheduled_date: todayIso, reminder_minutes: 15, source: 'manual', created_at: isoNow, updated_at: isoNow },
      { id: 't2', user_id: userId, title: 'کار عمیق روی سناریوی ویدئو جدید · Deep work', notes: null, bucket: 'morning', module_slug: 'content', priority: 'high', completed: false, completed_at: null, due_at: inTwoHours.toISOString(), scheduled_date: todayIso, reminder_minutes: 15, source: 'manual', created_at: isoNow, updated_at: isoNow },
      { id: 't3', user_id: userId, title: 'تمرین قدرتی بالاتنه — ۴۵ دقیقه', notes: null, bucket: 'afternoon', module_slug: 'fitness', priority: 'medium', completed: false, completed_at: null, due_at: null, scheduled_date: todayIso, reminder_minutes: 30, source: 'manual', created_at: isoNow, updated_at: isoNow },
      { id: 't4', user_id: userId, title: 'بررسی تراز مالی هفته و ثبت مخارج', notes: null, bucket: 'evening', module_slug: 'finance', priority: 'medium', completed: false, completed_at: null, due_at: null, scheduled_date: todayIso, reminder_minutes: null, source: 'manual', created_at: isoNow, updated_at: isoNow },
    ],
    events: [
      { id: 'e1', user_id: userId, title: 'جلسه مرور پرونده‌های حقوقی', description: 'بررسی نکات آیین دادرسی', category: 'law', priority: 'high', starts_at: inTwoHours.toISOString(), ends_at: inThreeHours.toISOString(), recurrence_rule: 'none', reminder_minutes: 15, location: 'دفتر کار', created_at: isoNow, updated_at: isoNow },
      { id: 'e2', user_id: userId, title: 'ضبط و تدوین ریلز هفتگی', description: 'تولید محتوای دوزبانه', category: 'content', priority: 'medium', starts_at: tomorrowMorning.toISOString(), ends_at: tomorrowMorningEnd.toISOString(), recurrence_rule: 'weekly', reminder_minutes: 30, location: 'استودیو', created_at: isoNow, updated_at: isoNow },
    ],
    weeklySchedules: [
      { id: 'w1', user_id: userId, title: 'مطالعه حقوق مدنی', category: 'law', day_index: 0, start_hour: 9, duration_hours: 2, week_start: weekStart, is_recurring: true, event_id: null, created_at: isoNow, updated_at: isoNow },
      { id: 'w2', user_id: userId, title: 'تمرین باشگاه', category: 'fitness', day_index: 1, start_hour: 17, duration_hours: 1.5, week_start: weekStart, is_recurring: true, event_id: null, created_at: isoNow, updated_at: isoNow },
      { id: 'w3', user_id: userId, title: 'سناریو و ضبط محتوا', category: 'content', day_index: 2, start_hour: 10, duration_hours: 2, week_start: weekStart, is_recurring: false, event_id: null, created_at: isoNow, updated_at: isoNow },
      { id: 'w4', user_id: userId, title: 'کار عمیق و برنامه‌ریزی', category: 'deep_work', day_index: 3, start_hour: 8, duration_hours: 2, week_start: weekStart, is_recurring: true, event_id: null, created_at: isoNow, updated_at: isoNow },
      { id: 'w5', user_id: userId, title: 'مرور بودجه و سرمایه‌گذاری', category: 'finance', day_index: 5, start_hour: 11, duration_hours: 1, week_start: weekStart, is_recurring: true, event_id: null, created_at: isoNow, updated_at: isoNow },
      { id: 'w6', user_id: userId, title: 'جمع‌بندی و برنامه هفته بعد', category: 'personal', day_index: 6, start_hour: 18, duration_hours: 1, week_start: weekStart, is_recurring: true, event_id: null, created_at: isoNow, updated_at: isoNow },
    ],
    goals: [
      { id: 'g1', user_id: userId, parent_id: null, title: 'تندرستی و آمادگی بدنی', category: 'fitness', progress: 68, target_date: null, status: 'active', node_order: 1, created_at: isoNow, updated_at: isoNow },
      { id: 'g2', user_id: userId, parent_id: null, title: 'تسلط بر مباحث حقوقی', category: 'law', progress: 54, target_date: null, status: 'active', node_order: 2, created_at: isoNow, updated_at: isoNow },
      { id: 'g3', user_id: userId, parent_id: null, title: 'انتشار ۲۴ ویدئوی باکیفیت', category: 'content', progress: 42, target_date: null, status: 'active', node_order: 3, created_at: isoNow, updated_at: isoNow },
      { id: 'g4', user_id: userId, parent_id: null, title: 'ذخیره مالی ۶ ماهه', category: 'finance', progress: 75, target_date: null, status: 'active', node_order: 4, created_at: isoNow, updated_at: isoNow },
      { id: 'g1a', user_id: userId, parent_id: 'g1', title: '۳ جلسه تمرین هفتگی', category: 'fitness', progress: 80, target_date: null, status: 'active', node_order: 1, created_at: isoNow, updated_at: isoNow },
      { id: 'g2a', user_id: userId, parent_id: 'g2', title: 'خلاصه‌نویسی آرای وحدت رویه', category: 'law', progress: 50, target_date: null, status: 'active', node_order: 1, created_at: isoNow, updated_at: isoNow },
    ],
    habits: [
      { id: 'h1', user_id: userId, title: 'حداقل ۳۰ دقیقه تحرک روزانه', category: 'fitness', target_per_week: 5, completed_dates: [todayIso, addDaysToIso(todayIso, -1), addDaysToIso(todayIso, -2)], streak: 3, active: true, created_at: isoNow, updated_at: isoNow },
      { id: 'h2', user_id: userId, title: 'مطالعه متمرکز پیش از خواب', category: 'law', target_per_week: 6, completed_dates: [addDaysToIso(todayIso, -1)], streak: 1, active: true, created_at: isoNow, updated_at: isoNow },
      { id: 'h3', user_id: userId, title: 'ثبت مخارج روزانه', category: 'finance', target_per_week: 7, completed_dates: [todayIso, addDaysToIso(todayIso, -1)], streak: 2, active: true, created_at: isoNow, updated_at: isoNow },
    ],
    dailyCheckin: {
      id: 'dc1',
      user_id: userId,
      checkin_date: todayIso,
      water_glasses: 4,
      sleep_hours: 7.5,
      move_minutes: 20,
      mood: 4,
      energy: 4,
      reading_pages: 18,
      notes: null,
      updated_at: isoNow,
    },
    notifications: [
      {
        id: 'n1',
        user_id: userId,
        title: 'یادآور جلسه مرور پرونده‌های حقوقی',
        body: 'تا ۱۵ دقیقه دیگر شروع می‌شود — بخش برنامه‌ریز هفتگی',
        category: 'event',
        is_read: false,
        deep_link: '/?tab=weekly',
        source_key: 'demo-1',
        scheduled_for: isoNow,
        delivered_at: isoNow,
        delivery_status: 'delivered',
        attempt_count: 1,
        created_at: isoNow,
      },
      {
        id: 'n2',
        user_id: userId,
        title: 'خلاصه برنامه امروز آماده است',
        body: '۴ کار فعال و ۲ رویداد پیش‌رو برای امروز ثبت شده است',
        category: 'summary',
        is_read: true,
        deep_link: '/',
        source_key: 'demo-2',
        scheduled_for: isoNow,
        delivered_at: isoNow,
        delivery_status: 'delivered',
        attempt_count: 1,
        created_at: isoNow,
      },
    ],
    notificationSettings: {
      user_id: userId,
      push_enabled: false,
      in_app_enabled: true,
      default_reminder_minutes: 15,
      daily_agenda_time: '08:00:00',
      weekly_planning_reminder: true,
      quiet_hours_start: '23:00:00',
      quiet_hours_end: '07:00:00',
      updated_at: isoNow,
    },
    moduleEntries: [
      { id: 'me1', user_id: userId, module_slug: 'fitness', title: 'دویدن استقامتی + تمرین بالاتنه', status: 'completed', metric_value: 45, metric_unit: 'min', entry_date: todayIso, meta: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'me2', user_id: userId, module_slug: 'law', title: 'حقوق تعهدات — ماده ۲۱۹ تا ۲۴۰', status: 'in_progress', metric_value: 2.5, metric_unit: 'hrs', entry_date: todayIso, meta: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'me3', user_id: userId, module_slug: 'content', title: 'اسکریپت قسمت معرفی سیستم عامل زندگی', status: 'filming', metric_value: 60, metric_unit: 'sec', entry_date: todayIso, meta: {}, created_at: isoNow, updated_at: isoNow },
      { id: 'me4', user_id: userId, module_slug: 'finance', title: 'پس‌انداز ماهانه صندوق ذخیره', status: 'income', metric_value: 15000000, metric_unit: 'IRR', entry_date: todayIso, meta: {}, created_at: isoNow, updated_at: isoNow },
    ],
  }
}
