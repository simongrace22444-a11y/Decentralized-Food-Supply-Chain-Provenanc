(define-constant ERR-NOT-AUTHORIZED u100)
(define-constant ERR-INVALID-PRODUCT-ID u101)
(define-constant ERR-INVALID-ORIGIN u102)
(define-constant ERR-INVALID-HARVEST-DATE u103)
(define-constant ERR-INVALID-INITIAL-TEMP u104)
(define-constant ERR-INVALID-INITIAL-HUMIDITY u105)
(define-constant ERR-BATCH-ALREADY-EXISTS u106)
(define-constant ERR-BATCH-NOT-FOUND u107)
(define-constant ERR-INVALID-TIMESTAMP u108)
(define-constant ERR-AUTHORITY-NOT-VERIFIED u109)
(define-constant ERR-INVALID-INITIAL-PH u110)
(define-constant ERR-INVALID-BATCH-SIZE u111)
(define-constant ERR-BATCH-UPDATE-NOT-ALLOWED u112)
(define-constant ERR-INVALID-UPDATE-PARAM u113)
(define-constant ERR-MAX-BATCHES-EXCEEDED u114)
(define-constant ERR-INVALID-BATCH-TYPE u115)
(define-constant ERR-INVALID-QUALITY-GRADE u116)
(define-constant ERR-INVALID-STORAGE-CONDITION u117)
(define-constant ERR-INVALID-LOCATION u118)
(define-constant ERR-INVALID-CERTIFICATION u119)
(define-constant ERR-INVALID-STATUS u120)
(define-constant ERR-INVALID-EXPIRY-DATE u121)
(define-constant ERR-INVALID-SUPPLIER-ID u122)
(define-constant ERR-INVALID-PRODUCT-CATEGORY u123)
(define-constant ERR-INVALID-WEIGHT u124)
(define-constant ERR-INVALID-VOLUME u125)

(define-data-var next-batch-id uint u0)
(define-data-var max-batches uint u1000000)
(define-data-var registration-fee uint u500)
(define-data-var authority-contract (optional principal) none)

(define-map batches
  uint
  {
    product-id: (string-ascii 64),
    origin: (string-utf8 128),
    harvest-date: uint,
    initial-temp: int,
    initial-humidity: uint,
    initial-ph: uint,
    batch-size: uint,
    timestamp: uint,
    producer: principal,
    batch-type: (string-ascii 32),
    quality-grade: uint,
    storage-condition: (string-ascii 64),
    location: (string-utf8 128),
    certification: (string-ascii 64),
    status: bool,
    expiry-date: uint,
    supplier-id: (string-ascii 64),
    product-category: (string-ascii 32),
    weight: uint,
    volume: uint
  }
)

(define-map batches-by-product-id
  (string-ascii 64)
  uint)

(define-map batch-updates
  uint
  {
    update-origin: (string-utf8 128),
    update-harvest-date: uint,
    update-timestamp: uint,
    updater: principal,
    update-batch-size: uint
  }
)

(define-read-only (get-batch (id uint))
  (map-get? batches id)
)

(define-read-only (get-batch-updates (id uint))
  (map-get? batch-updates id)
)

(define-read-only (is-batch-registered (product-id (string-ascii 64)))
  (is-some (map-get? batches-by-product-id product-id))
)

(define-private (validate-product-id (id (string-ascii 64)))
  (if (and (> (len id) u0) (<= (len id) u64))
      (ok true)
      (err ERR-INVALID-PRODUCT-ID))
)

(define-private (validate-origin (origin (string-utf8 128)))
  (if (and (> (len origin) u0) (<= (len origin) u128))
      (ok true)
      (err ERR-INVALID-ORIGIN))
)

(define-private (validate-harvest-date (date uint))
  (if (> date u0)
      (ok true)
      (err ERR-INVALID-HARVEST-DATE))
)

(define-private (validate-initial-temp (temp int))
  (if (and (>= temp -50) (<= temp 100))
      (ok true)
      (err ERR-INVALID-INITIAL-TEMP))
)

(define-private (validate-initial-humidity (humidity uint))
  (if (<= humidity u100)
      (ok true)
      (err ERR-INVALID-INITIAL-HUMIDITY))
)

(define-private (validate-initial-ph (ph uint))
  (if (and (>= ph u0) (<= ph u14))
      (ok true)
      (err ERR-INVALID-INITIAL-PH))
)

(define-private (validate-batch-size (size uint))
  (if (> size u0)
      (ok true)
      (err ERR-INVALID-BATCH-SIZE))
)

(define-private (validate-timestamp (ts uint))
  (if (>= ts block-height)
      (ok true)
      (err ERR-INVALID-TIMESTAMP))
)

(define-private (validate-batch-type (type (string-ascii 32)))
  (if (or (is-eq type "organic") (is-eq type "conventional") (is-eq type "gmo"))
      (ok true)
      (err ERR-INVALID-BATCH-TYPE))
)

(define-private (validate-quality-grade (grade uint))
  (if (<= grade u5)
      (ok true)
      (err ERR-INVALID-QUALITY-GRADE))
)

(define-private (validate-storage-condition (condition (string-ascii 64)))
  (if (and (> (len condition) u0) (<= (len condition) u64))
      (ok true)
      (err ERR-INVALID-STORAGE-CONDITION))
)

(define-private (validate-location (loc (string-utf8 128)))
  (if (and (> (len loc) u0) (<= (len loc) u128))
      (ok true)
      (err ERR-INVALID-LOCATION))
)

(define-private (validate-certification (cert (string-ascii 64)))
  (if (<= (len cert) u64)
      (ok true)
      (err ERR-INVALID-CERTIFICATION))
)

(define-private (validate-expiry-date (date uint))
  (if (> date block-height)
      (ok true)
      (err ERR-INVALID-EXPIRY-DATE))
)

(define-private (validate-supplier-id (id (string-ascii 64)))
  (if (<= (len id) u64)
      (ok true)
      (err ERR-INVALID-SUPPLIER-ID))
)

(define-private (validate-product-category (cat (string-ascii 32)))
  (if (and (> (len cat) u0) (<= (len cat) u32))
      (ok true)
      (err ERR-INVALID-PRODUCT-CATEGORY))
)

(define-private (validate-weight (w uint))
  (if (> w u0)
      (ok true)
      (err ERR-INVALID-WEIGHT))
)

(define-private (validate-volume (v uint))
  (if (> v u0)
      (ok true)
      (err ERR-INVALID-VOLUME))
)

(define-private (validate-principal (p principal))
  (if (not (is-eq p 'SP000000000000000000002Q6VF78))
      (ok true)
      (err ERR-NOT-AUTHORIZED))
)

(define-public (set-authority-contract (contract-principal principal))
  (begin
    (try! (validate-principal contract-principal))
    (asserts! (is-none (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set authority-contract (some contract-principal))
    (ok true)
  )
)

(define-public (set-max-batches (new-max uint))
  (begin
    (asserts! (> new-max u0) (err ERR-INVALID-UPDATE-PARAM))
    (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set max-batches new-max)
    (ok true)
  )
)

(define-public (set-registration-fee (new-fee uint))
  (begin
    (asserts! (>= new-fee u0) (err ERR-INVALID-UPDATE-PARAM))
    (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set registration-fee new-fee)
    (ok true)
  )
)

(define-public (register-batch
  (product-id (string-ascii 64))
  (origin (string-utf8 128))
  (harvest-date uint)
  (initial-temp int)
  (initial-humidity uint)
  (initial-ph uint)
  (batch-size uint)
  (batch-type (string-ascii 32))
  (quality-grade uint)
  (storage-condition (string-ascii 64))
  (location (string-utf8 128))
  (certification (string-ascii 64))
  (expiry-date uint)
  (supplier-id (string-ascii 64))
  (product-category (string-ascii 32))
  (weight uint)
  (volume uint)
)
  (let (
        (next-id (var-get next-batch-id))
        (current-max (var-get max-batches))
        (authority (var-get authority-contract))
      )
    (asserts! (< next-id current-max) (err ERR-MAX-BATCHES-EXCEEDED))
    (try! (validate-product-id product-id))
    (try! (validate-origin origin))
    (try! (validate-harvest-date harvest-date))
    (try! (validate-initial-temp initial-temp))
    (try! (validate-initial-humidity initial-humidity))
    (try! (validate-initial-ph initial-ph))
    (try! (validate-batch-size batch-size))
    (try! (validate-batch-type batch-type))
    (try! (validate-quality-grade quality-grade))
    (try! (validate-storage-condition storage-condition))
    (try! (validate-location location))
    (try! (validate-certification certification))
    (try! (validate-expiry-date expiry-date))
    (try! (validate-supplier-id supplier-id))
    (try! (validate-product-category product-category))
    (try! (validate-weight weight))
    (try! (validate-volume volume))
    (asserts! (is-none (map-get? batches-by-product-id product-id)) (err ERR-BATCH-ALREADY-EXISTS))
    (let ((authority-recipient (unwrap! authority (err ERR-AUTHORITY-NOT-VERIFIED))))
      (try! (stx-transfer? (var-get registration-fee) tx-sender authority-recipient))
    )
    (map-set batches next-id
      {
        product-id: product-id,
        origin: origin,
        harvest-date: harvest-date,
        initial-temp: initial-temp,
        initial-humidity: initial-humidity,
        initial-ph: initial-ph,
        batch-size: batch-size,
        timestamp: block-height,
        producer: tx-sender,
        batch-type: batch-type,
        quality-grade: quality-grade,
        storage-condition: storage-condition,
        location: location,
        certification: certification,
        status: true,
        expiry-date: expiry-date,
        supplier-id: supplier-id,
        product-category: product-category,
        weight: weight,
        volume: volume
      }
    )
    (map-set batches-by-product-id product-id next-id)
    (var-set next-batch-id (+ next-id u1))
    (print { event: "batch-registered", id: next-id })
    (ok next-id)
  )
)

(define-public (update-batch
  (batch-id uint)
  (update-origin (string-utf8 128))
  (update-harvest-date uint)
  (update-batch-size uint)
)
  (let ((batch (map-get? batches batch-id)))
    (match batch
      b
        (begin
          (asserts! (is-eq (get producer b) tx-sender) (err ERR-NOT-AUTHORIZED))
          (try! (validate-origin update-origin))
          (try! (validate-harvest-date update-harvest-date))
          (try! (validate-batch-size update-batch-size))
          (map-set batches batch-id
            {
              product-id: (get product-id b),
              origin: update-origin,
              harvest-date: update-harvest-date,
              initial-temp: (get initial-temp b),
              initial-humidity: (get initial-humidity b),
              initial-ph: (get initial-ph b),
              batch-size: update-batch-size,
              timestamp: block-height,
              producer: (get producer b),
              batch-type: (get batch-type b),
              quality-grade: (get quality-grade b),
              storage-condition: (get storage-condition b),
              location: (get location b),
              certification: (get certification b),
              status: (get status b),
              expiry-date: (get expiry-date b),
              supplier-id: (get supplier-id b),
              product-category: (get product-category b),
              weight: (get weight b),
              volume: (get volume b)
            }
          )
          (map-set batch-updates batch-id
            {
              update-origin: update-origin,
              update-harvest-date: update-harvest-date,
              update-timestamp: block-height,
              updater: tx-sender,
              update-batch-size: update-batch-size
            }
          )
          (print { event: "batch-updated", id: batch-id })
          (ok true)
        )
      (err ERR-BATCH-NOT-FOUND)
    )
  )
)

(define-public (get-batch-count)
  (ok (var-get next-batch-id))
)

(define-public (check-batch-existence (product-id (string-ascii 64)))
  (ok (is-batch-registered product-id))
)