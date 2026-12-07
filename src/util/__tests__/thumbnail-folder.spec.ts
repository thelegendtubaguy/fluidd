import thumbnailFolder from '../thumbnail-folder'

describe('thumbnailFolder', () => {
  it('takes a thumbnail from its file\'s folder', () => {
    expect(thumbnailFolder('gcodes', 'USB', '.thumbs/part-300x300.png')).toBe('gcodes/USB')
    expect(thumbnailFolder('gcodes', '', '.thumbs/part-300x300.png')).toBe('gcodes')
    expect(thumbnailFolder('timelapse', 'old', 'part.jpg')).toBe('timelapse/old')
  })

  it('takes a .3mf\'s thumbnail from the root, as QIDI\'s Moonraker gives it', () => {
    expect(thumbnailFolder('gcodes', 'USB', '.thumbs/USB/part.gcode/plate_1.png')).toBe('gcodes')
    expect(thumbnailFolder('gcodes', 'USB/jobs', '.thumbs/USB/jobs/part.gcode/plate_1.png')).toBe('gcodes')
    expect(thumbnailFolder('gcodes', '', '.thumbs/part.gcode/plate_1.png')).toBe('gcodes')
  })
})
