/**
 * Sortable table - click column headers to sort
 * Usage: Add class "sortable-table" to table, data-sort-type="number|text|date" to th, data-sort to td
 */
(function() {
    function initSortableTables() {
        document.querySelectorAll('.sortable-table').forEach(function(table) {
            var headers = table.querySelectorAll('thead th[data-sort-type]');
            headers.forEach(function(th, colIndex) {
                th.style.cursor = 'pointer';
                th.style.userSelect = 'none';
                th.setAttribute('role', 'button');
                th.setAttribute('tabindex', '0');
                th.setAttribute('aria-sort', 'none');
                if (!th.querySelector('.sort-icon')) {
                    var icon = document.createElement('span');
                    icon.className = 'sort-icon';
                    icon.innerHTML = ' <i class="fa-solid fa-sort" style="opacity:0.5;font-size:0.7em;"></i>';
                    th.appendChild(icon);
                }
                th.addEventListener('click', function() { sortTable(table, colIndex, th); });
                th.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        sortTable(table, colIndex, th);
                    }
                });
            });
        });
    }

    function sortTable(table, colIndex, th) {
        var tbody = table.querySelector('tbody');
        if (!tbody) return;
        var rows = Array.from(tbody.querySelectorAll('tr'));
        if (rows.length === 0) return;

        var sortType = th.getAttribute('data-sort-type') || 'text';
        var currentDir = th.getAttribute('data-sort-dir') || 'asc';
        var newDir = currentDir === 'asc' ? 'desc' : 'asc';
        th.setAttribute('data-sort-dir', newDir);
        th.setAttribute('aria-sort', newDir === 'asc' ? 'ascending' : 'descending');

        table.querySelectorAll('thead th[data-sort-type]').forEach(function(h) {
            if (h !== th) {
                h.removeAttribute('data-sort-dir');
                h.setAttribute('aria-sort', 'none');
                var icon = h.querySelector('.sort-icon i');
                if (icon) icon.className = 'fa-solid fa-sort';
            }
        });
        var icon = th.querySelector('.sort-icon i');
        if (icon) icon.className = 'fa-solid fa-sort-' + (newDir === 'asc' ? 'up' : 'down');

        rows.sort(function(a, b) {
            var cellA = a.querySelectorAll('td')[colIndex];
            var cellB = b.querySelectorAll('td')[colIndex];
            if (!cellA || !cellB) return 0;
            var valA = cellA.getAttribute('data-sort') !== null ? cellA.getAttribute('data-sort') : cellA.textContent.trim();
            var valB = cellB.getAttribute('data-sort') !== null ? cellB.getAttribute('data-sort') : cellB.textContent.trim();

            var cmp = 0;
            if (sortType === 'number') {
                var numA = parseFloat(valA) || 0;
                var numB = parseFloat(valB) || 0;
                cmp = numA - numB;
            } else if (sortType === 'date') {
                var dateA = new Date(valA).getTime() || 0;
                var dateB = new Date(valB).getTime() || 0;
                cmp = dateA - dateB;
            } else {
                cmp = String(valA).localeCompare(String(valB), undefined, { numeric: true });
            }
            return newDir === 'asc' ? cmp : -cmp;
        });

        rows.forEach(function(row) { tbody.appendChild(row); });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSortableTables);
    } else {
        initSortableTables();
    }
})();
