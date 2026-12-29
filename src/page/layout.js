/* choose the full-screen game layout before the first paint (the same test as APP below), so the old page with the keyboard keys never flashes up while the 3D library downloads */
(function(){var q=location.search,lo=matchMedia('(pointer:coarse)').matches||innerHeight<520||innerWidth<640;document.documentElement.classList.add(lo||/[?&]app\b/.test(q)||!/[?&]keys\b/.test(q)?'app':'desk')})();
