local separator = '<span class="breadcrumb-separator" aria-hidden="true">›</span>'

local function escape_html(text)
  return (text:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;'))
end

function Meta(meta)
  local input = quarto.doc.input_file:gsub('\\', '/')
  local root = quarto.project.directory:gsub('\\', '/')
  local page = input:sub(#root + 2)
  if page == 'index.qmd' or not meta.title then
    return
  end

  local parts = {'<li><a href="/index.html">Home</a></li>'}
  local function parent(label, href)
    table.insert(parts, '<li>' .. separator .. '<a href="' .. href .. '">' .. label .. '</a></li>')
  end

  if page:match('^comet/') or page:match('^lab/') then
    parent('Projects', '/projects.html')
    if page ~= 'lab/index.qmd' then parent('Lab protocols', '/lab/index.html') end
  end
  if page:match('^comet/') and page ~= 'comet/index.qmd' then
    parent('COMET', '/comet/index.html')
  end
  if page == 'lab/single-cell-scanpy.qmd' then
    parent('Single-cell analysis', '/lab/single-cell.html')
  end
  if page:match('^posts/') then
    parent('Blog', '/blog.html')
  end

  local current = escape_html(pandoc.utils.stringify(meta['breadcrumb-title'] or meta.title))
  table.insert(parts, '<li aria-current="page">' .. separator .. current .. '</li>')
  quarto.doc.include_text('before-body', '<nav class="site-breadcrumbs" aria-label="Breadcrumb"><ol>'
    .. table.concat(parts) .. '</ol></nav>')
end
