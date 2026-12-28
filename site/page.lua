-- Builds the frame of every page: the menu, the head with Mirza, the way through a series, and the footer.
-- A page only says, in its header:   mirza: tools        what Mirza carries (a file in site/mirza/)
--                                    says: "One line."   what he says at the top
-- and on a heading:                  ## Title {mirza="What he says when this part is on the screen."}
local root = quarto.project.directory .. '/'
local page = quarto.doc.input_file:gsub('\\', '/'):sub(#root + 1):gsub('%.qmd$', '')
local function read(path) local f = assert(io.open(root .. path)); local t = f:read('a'); f:close(); return t end
local function html(text) return pandoc.MetaBlocks { pandoc.RawBlock('html', text) } end
local function plain(value) return (pandoc.utils.stringify(value):gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;')) end

local robot = read('site/mirza/robot.svg')
local function mirza(prop) return '<svg class="mirza" viewBox="0 0 70 50" aria-hidden="true">' .. robot .. (prop and read('site/mirza/' .. prop .. '.svg') or '') .. '</svg>' end

-- Where this page stands in the lab protocols
local lab, part, before, after = pandoc.json.decode(read('site/lab.json'), false), nil, nil, nil
do
  local all = {}
  for _, p in ipairs(lab.parts) do
    for _, one in ipairs(p.pages) do all[#all + 1] = one; if one[1] == page then part = p; before = all[#all - 1] end end
    for _, one in ipairs(p.later or {}) do if one == page then part = p end end
  end
  for i, one in ipairs(all) do if one[1] == page then after = all[i + 1] end end
end
local in_lab = part ~= nil or page == 'lab/index'

local function path()
  if not in_lab then return '' end
  local t = '<nav class="path" aria-label="Lab protocols"><a href="/projects.html">Projects</a>'
  if not part then return t .. '</nav>' end
  t = t .. '<a href="' .. lab.home[2] .. '">' .. lab.home[1] .. '</a><b>' .. part.name .. '</b>'
  for _, one in ipairs(part.pages) do t = t .. '<a href="/' .. one[1] .. '.html"' .. (one[1] == page and ' aria-current="page"' or '') .. '>' .. one[2] .. '</a>' end
  return t .. '</nav>'
end

local tab = in_lab and 'projects' or page
local function header() return (read('site/header.html'):gsub('<a href="/' .. tab:gsub('%p', '%%%0') .. '%.html">', '<a href="/' .. tab .. '.html" aria-current="page">', 1)) end

local function next_page()
  if not part or not (before or after) then return '' end
  local function link(one, word, class) return one and '<a class="' .. class .. '" href="/' .. one[1] .. '.html"><small>' .. word .. '</small>' .. one[2] .. '</a>' or '' end
  return '<nav class="onward" aria-label="Next protocol">' .. link(before, 'Before', 'before') .. link(after, 'Next', 'after') .. '</nav>'
end

return {
  {
    Meta = function(meta)
      local home = page == 'index'
      meta['page-class'] = home and 'home-page' or in_lab and 'lesson-page' or page .. '-page'
      meta['page-css'] = home and '/styles/home.css' or in_lab and '/styles/lesson.css' or nil
      meta['preload'] = home and { 'home/line.js', 'home/story.js', 'home/scenes.js', 'home/games.js', 'home/opening.js', 'home/places.js', 'home/court.js', 'home/dna.js', 'figures.js', 'helpers.js' } or in_lab and { 'helpers.js', 'lesson/pictures.js' } or { 'helpers.js' }
      meta['page-js'] = in_lab and '/js/lesson/lesson.js' or nil
      meta['canonical'] = 'https://arashabadi.github.io/' .. (home and '' or (page:gsub('index$', '')) .. (page:match('index$') and '' or '.html'))
      meta['site-header'] = html(header())
      if home then return meta end
      meta['site-footer'] = html(read('site/footer.html'))
      meta['page-end'] = html(next_page())
      local note = meta.note and '<p class="note-line">' .. plain(meta.note) .. '</p>' or ''
      meta['page-head'] = html('<header class="page-head quarto-title-block">' -- with this name Quarto leaves our heading where it is
        .. '' .. path() .. '<h1>' .. plain(meta.heading or meta.title) .. '</h1>' .. note
        .. (meta.description and '<p class="lead">' .. plain(meta.lead or meta.description) .. '</p>' or '')
        .. '<div class="page-line">' .. mirza(meta.mirza and plain(meta.mirza)) .. (meta.says and '<p class="bubble">' .. plain(meta.says) .. '</p>' or '') .. '</div></header>')
      return meta
    end,
    -- [name]{.art} becomes one of the drawings of the homepage
    Span = function(el)
      if el.classes:includes('art') then return pandoc.RawInline('html', '<canvas class="art" data-art="' .. plain(el.content) .. '" width="990" height="600" aria-hidden="true"></canvas>') end
    end,
    -- Links to other sites open beside this one
    Link = function(el) if el.target:match('^https?://') then el.attributes.target = '_blank'; el.attributes.rel = 'noopener'; return el end end,
    -- ::: {.plain}  Mirza explains it with something from daily life
    Div = function(el)
      if el.classes:includes('plain') then el.content:insert(1, pandoc.RawBlock('html', mirza())); return el end
    end
  }
}
