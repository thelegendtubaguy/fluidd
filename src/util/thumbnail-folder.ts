/**
 * The folder a file's thumbnail path is relative to. Moonraker gives it from the
 * file's own folder, except that QIDI's Moonraker gives a .3mf's from the root
 * itself: `.thumbs/USB/part.gcode/plate_1.png` for `USB/part.gcode.3mf`.
 */
const thumbnailFolder = (root: string, path: string, relativePath: string) => (
  path && !relativePath.startsWith(`.thumbs/${path}/`)
    ? `${root}/${path}`
    : root
)

export default thumbnailFolder
