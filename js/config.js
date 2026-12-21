(function (AA) {
  'use strict';

  AA.config = {
    APP_NAME: 'Audit AI',
    SUBMIT_LABEL: 'Run audit',
    ASSETS: {
      logo: 'assetcues-logo.png'
    },
    DEFAULT_API_BASE: 'https://audit-ai-zn3b.onrender.com',
    ENDPOINTS: {
      analyze: '/api/audit-ai',
      health: '/api/health'
    },
    /* The service stops an audit after 120 s. The page waits a little longer, so the
       service's own "took too long" answer arrives first. */
    REQUEST_TIMEOUT_MS: 150000,
    HEALTH_TIMEOUT_MS: 4000,
    /* The same limits as the service: 10 MB a photo, 25 MB for all photos, and the most photos
       an area takes (`max` in SLOTS below: 2 tagging, 3 audit). */
    MAX_IMAGE_BYTES: 10 * 1024 * 1024,
    MAX_TOTAL_BYTES: 25 * 1024 * 1024,
    ACCEPT_MIME: ['image/jpeg', 'image/png', 'image/webp'],
    ACCEPT_EXT: ['.jpg', '.jpeg', '.png', '.webp'],
    MAX_ID_DIGITS: 12,
    /* The two photo areas. `field` is the form-data key the service reads, `max` the most
       photos the service takes in that area. */
    SLOTS: {
      tagging: {
        field: 'TaggingImages',
        title: 'Tagging photos',
        word: 'tagging',
        max: 2,
        addLabel: 'Add tagging photos',
        addHint: 'Photos taken when the asset was tagged'
      },
      audit: {
        field: 'AuditImages',
        title: 'Audit photos',
        word: 'audit',
        max: 3,
        addLabel: 'Add audit photos',
        addHint: 'Photos taken now, at audit'
      }
    },
    /* The service sends no progress, so the waiting screen shows these lines in turn. */
    ROTATOR: [
      'Checking what each photo shows…',
      'Comparing the tags…',
      'Comparing the asset…',
      'Checking the condition…'
    ],
    ROTATOR_MS: 4000,
    PAIR_SWAP_MS: 3500,
    LONG_WAIT_MS: 60000,
    LONG_WAIT: 'This is taking longer than usual. Still working.',
    /* The checks, in the order they are shown. `assetname` and `recapture` are shown only when
       the service sends them. */
    CHECKS: [
      { key: 'tagnumber',      title: 'Tag number' },
      { key: 'tagposition',    title: 'Tag position' },
      { key: 'tagtamper',      title: 'Tag tampering' },
      { key: 'assetmatch',     title: 'Same asset' },
      { key: 'brandmodel',     title: 'Brand' },
      { key: 'assetcondition', title: 'Condition' },
      { key: 'assetname',      title: 'Asset name', optional: true },
      { key: 'recapture',      title: 'Screen photo check', optional: true }
    ],
    STATUS: {
      pass:   { label: 'Pass',        chip: 'chip--ok' },
      fail:   { label: 'Fail',        chip: 'chip--bad' },
      review: { label: 'Review',      chip: 'chip--warn' },
      none:   { label: 'Not checked', chip: 'chip--neutral' }
    },
    VERDICTS: {
      pass:       { title: 'Audit passed',                 icon: 'check', fallback: 'No problems found.' },
      review:     { title: 'Needs review',                 icon: 'info',  fallback: '' },
      fail:       { title: 'Audit failed',                 icon: 'x',     fallback: '' },
      incomplete: { title: 'Audit could not be completed', icon: 'alert',
                    fallback: 'This is a processing issue, not a problem with the uploaded photos.' }
    },
    /* Where a tag number came from, in plain words. */
    SOURCE_WORDS: {
      decoded: 'scanned',
      vision: 'read from the photo'
    },
    GRADES: {
      excellent: { color: 'var(--g-excellent)', bg: 'var(--g-excellent-bg)' },
      good:      { color: 'var(--g-good)',      bg: 'var(--g-good-bg)' },
      fair:      { color: 'var(--g-fair)',      bg: 'var(--g-fair-bg)' },
      poor:      { color: 'var(--g-poor)',      bg: 'var(--g-poor-bg)' },
      bad:       { color: 'var(--g-bad)',       bg: 'var(--g-bad-bg)' },
      unknown:   { color: 'var(--g-unknown)',   bg: 'var(--g-unknown-bg)' }
    },
    STORAGE: {
      apiBase: 'audit.apiBase',
      unlocked: 'audit.unlocked',
      demoMode: 'audit.demoMode'
    },
    /**
     * Soft access gate (SHA-256 of password + salt).
     * The same password as the Additional Asset frontend. Never write the password in this file.
     * To change it: set LOCK_HASH to the hex SHA-256 of (password + LOCK_SALT). See README "Access lock".
     */
    LOCK_ENABLED: true,
    LOCK_SALT: 'aa.frontend.lock.v1',
    LOCK_HASH: 'dd955b7bae7d83930e05d52a26385f7b637c1a4021221b7eacd843658efe0d4f'
  };

  AA.state = {
    view: 'idle',
    /* Each photo: { id, file, url }. The order is the upload order: photo 1 is the first item. */
    photos: { tagging: [], audit: [] },
    /* The optional fields under "Advanced". Each is sent only when it is filled in. */
    inputs: { tagNumber: '', assetName: '', assetDescription: '', customerId: '' },
    request: { startedAt: 0, uploadPct: 0 },
    result: null,
    rawResult: null,
    error: null,
    apiBase: AA.config.DEFAULT_API_BASE,
    health: 'checking',
    /* Demo mode: the name of the sample in use ('1' = all pass), or null for the real service. */
    mock: null,
    /* The sample named in the link (?mock=...), kept so the Demo switch can turn it back on. */
    mockParam: null
  };
})(window.AA = window.AA || {});
