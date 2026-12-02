/**
 * Advisories `npm run audit:npm` lets through, as a stopgap until a release fixes them.
 *
 * Each entry carries its reason and the condition for removing it.
 * The reason names the code of the dependency that was read to confirm the path is not reached.
 * An entry whose advisory is no longer reported fails the audit,
 * so this list cannot outlive the reasons it was written for.
 *
 * @type {Array<NpmAuditType.IgnoredAdvisory>}
 * @example
 * const IGNORED_ADVISORIES = [
 *   {
 *     id: 'GHSA-xxxx-xxxx-xxxx',
 *     package: 'example-package',
 *     path: 'example-parent > example-package',
 *     reason: 'No patched release exists, and the vulnerable code path is not reached from this repository.',
 *     removeWhen: 'example-package publishes a release outside the affected range, or the advisory is withdrawn',
 *   },
 * ]
 */
const IGNORED_ADVISORIES = [
  {
    id: 'GHSA-25mm-r35j-6hgm',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.22 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar UnpackSync never completes sync-stream extraction after any failing entry (PEND/UNPEND imbalance). Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-25mm-r35j-6hgm, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-mhqm-9wj8-w7r4',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Symlink containment bypass via nested symlink + \'..\' (lexical linkpath check). Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-mhqm-9wj8-w7r4, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-jmj2-9c5q-vw73',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.5 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Symlink linkpath containment bypass via entry paths ending in \'/.\'. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-jmj2-9c5q-vw73, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-hqgx-p3r3-2cfg',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-hqgx-p3r3-2cfg, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-gvrf-jx37-rjv5',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Symlink linkpath escape check is lexical: \'..\' after an in-archive symlink creates symlinks outside the extraction directory. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-gvrf-jx37-rjv5, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-6wwr-g865-f46r',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.22 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Nested symlink target can escape node-tar extraction root. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-6wwr-g865-f46r, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-4pf9-5fpx-xmr6',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.5 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-4pf9-5fpx-xmr6, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-3wwj-8j6r-q339',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.5 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5). Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-3wwj-8j6r-q339, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-98v3-7xjr-fg83',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.22 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar async extraction deadlocks permanently when an entry\'s linkpath is a hierarchical relative of its own path. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-98v3-7xjr-fg83, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-wpwg-r92p-fjjh',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-wpwg-r92p-fjjh, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-rgjp-p5j7-w36x',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.0 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-rgjp-p5j7-w36x, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-qv2w-fc3h-pm27',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-qv2w-fc3h-pm27, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-p96f-8xj2-g85p',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.0.0 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: ReadEntry pending PAX size reapplication permits metadata-body file smuggling. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-p96f-8xj2-g85p, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-mpg7-vg3p-wc3m',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows). Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-mpg7-vg3p-wc3m, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-ffhw-4r4q-5cwv',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-ffhw-4r4q-5cwv, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-7c32-79xj-j3jp',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar <8.0.2, and 7.5.24 is the latest 7.x release. The flaw is node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping. Only tar 8.0.2 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-7c32-79xj-j3jp, after node-gyp and sqlite3 move to a release that works with tar >=8.0.2',
    patchedOnlyIn: 'tar 8.0.2, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
  {
    id: 'GHSA-72fp-85cc-g945',
    package: 'tar',
    path: 'sqlite3 > node-gyp > tar | sqlite3 > tar',
    reason: 'No patched release in tar 7.x: the advisory covers tar >=7.5.22 <8.0.0, and 7.5.24 is the latest 7.x release. The flaw is node-tar crashes the process with an uncaught exception on a 4-byte zstd magic header when the Node runtime lacks native zstd. Only tar 8.0.0 breaks node-gyp: lib/install.js passes tar.extract() without a file option to pipeline() as a stream, which tar 8.0.5 refuses with "extract needs input or file" (checked by running npm rebuild sqlite3 --build-from-source with tar 8.0.5, which fails where tar 7.5.22 succeeds). tar is reached through sqlite3, a devDependency that is not shipped, either directly or through its optional node-gyp, and sqlite3 itself does not call tar. node-gyp calls tar.extract() only when sqlite3 is built from source, on the Node headers tarball downloaded from nodejs.org and checked against SHASUMS256.txt, or on a file given with --tarball, so no archive comes from outside.',
    removeWhen: 'npm audit on this lockfile no longer reports GHSA-72fp-85cc-g945, after node-gyp and sqlite3 move to a release that works with tar >=8.0.0',
    patchedOnlyIn: 'tar 8.0.0, a new major that node-gyp and sqlite3 do not support: node-gyp 13.1.0 and sqlite3 6.0.1, their latest releases, still depend on tar ^7',
  },
]

export default IGNORED_ADVISORIES
