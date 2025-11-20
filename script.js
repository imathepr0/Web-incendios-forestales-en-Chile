document.addEventListener('DOMContentLoaded', () => {

    const htmlElement = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const mainNavbar = document.getElementById('mainNavbar');

    // --- 1. Modo Oscuro/Claro ---
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    const applyTheme = (theme) => {
        htmlElement.setAttribute('data-bs-theme', theme);
        if(themeToggle) {
            themeToggle.innerHTML = theme === 'dark' ? '<i class="fa fa-sun"></i>' : '<i class="fa fa-moon"></i>';
        }
    };
    applyTheme(savedTheme);

    if(themeToggle) {
        themeToggle.addEventListener('click', () => {
            let currentTheme = htmlElement.getAttribute('data-bs-theme');
            let newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', newTheme);
            applyTheme(newTheme);
        });
    }

    // --- 2. Navbar Scroll ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainNavbar.style.padding = "0.5rem 0";
        } else {
            mainNavbar.style.padding = "0.8rem 0";
        }
    });

    // --- 3. BÚSQUEDA INTELIGENTE (COMPLETA) ---
    const searchToggle = document.getElementById('searchToggle');
    const searchBar = document.getElementById('searchBar');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const searchBtn = document.getElementById('searchBtn');

    if(searchToggle) {
        searchToggle.addEventListener('click', () => {
            searchBar.classList.toggle('show');
            if(searchBar.classList.contains('show')) searchInput.focus();
        });
    }

    // Función para recolectar contenido buscable
    const getSearchableContent = () => {
        // Seleccionamos secciones con ID para poder navegar a ellas
        const sections = document.querySelectorAll('section[id]');
        let contentMap = [];
        
        sections.forEach(section => {
            // Buscamos todos los párrafos, listas y títulos dentro de la sección
            const textElements = section.querySelectorAll('p, li, h3, h4, h5');
            
            textElements.forEach(el => {
                if(el.innerText.trim().length > 0) {
                    contentMap.push({
                        sectionId: section.id,
                        sectionTitle: section.querySelector('h2')?.innerText || 'Sección',
                        text: el.innerText,
                        element: el // Referencia al elemento DOM real para scroll/resaltado
                    });
                }
            });
        });
        return contentMap;
    };

    const performSearch = () => {
        const query = searchInput.value.toLowerCase().trim();
        if (query.length < 3) {
            searchResults.innerHTML = '<div class="p-2 text-muted small">Escribe al menos 3 letras...</div>';
            return;
        }

        const data = getSearchableContent();
        const matches = data.filter(item => item.text.toLowerCase().includes(query));

        if (matches.length === 0) {
            searchResults.innerHTML = '<div class="p-2 text-danger">No se encontraron resultados.</div>';
            return;
        }

        let html = '<ul class="list-group list-group-flush">';
        
        matches.slice(0, 5).forEach(match => { // Limitamos a 5 resultados
            // Crear fragmento de contexto
            const lowerText = match.text.toLowerCase();
            const index = lowerText.indexOf(query);
            
            // Tomar 30 caracteres antes y 30 después
            let start = Math.max(0, index - 30);
            let end = Math.min(match.text.length, index + query.length + 40);
            
            let snippet = match.text.substring(start, end);
            // Añadir puntos suspensivos si se corta
            if(start > 0) snippet = '...' + snippet;
            if(end < match.text.length) snippet = snippet + '...';

            // Resaltar la palabra en el snippet (visual en dropdown)
            const highlightedSnippet = snippet.replace(new RegExp(query, 'gi'), (m) => `<span class="fw-bold text-primary">${m}</span>`);

            html += `
                <li class="list-group-item list-group-item-action" style="cursor:pointer;" onclick="goToResult('${match.sectionId}', ${data.indexOf(match)})">
                    <div class="fw-bold small text-uppercase text-muted">${match.sectionTitle}</div>
                    <div class="small">${highlightedSnippet}</div>
                </li>
            `;
        });
        html += '</ul>';
        searchResults.innerHTML = html;
    };

    // Función global para navegar al resultado
    window.goToResult = (sectionId, index) => {
        const data = getSearchableContent();
        const targetItem = data[index];
        
        if(targetItem && targetItem.element) {
            // 1. Cerrar buscador
            searchBar.classList.remove('show');
            
            // 2. Scroll suave
            targetItem.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // 3. Resaltar (Clase CSS con animación)
            targetItem.element.classList.add('highlight-pulse');
            
            // 4. Quitar resaltado después de la animación
            setTimeout(() => {
                targetItem.element.classList.remove('highlight-pulse');
            }, 2000);
        }
    };

    if(searchBtn) searchBtn.addEventListener('click', performSearch);
    if(searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if(e.key === 'Enter') performSearch();
            else performSearch(); // Búsqueda en tiempo real
        });
    }

    // --- 4. Swiper ---
    const swiper = new Swiper('.mySwiper', {
        loop: true,
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        allowTouchMove: false, 
        noSwipingClass: 'swiper-no-swiping',
    });

    // --- 5. Comparador Antes/Después ---
    let activeContainer = null;

    const updateSlider = (x, container) => {
        const afterImage = container.querySelector('.ba-after');
        const divider = container.querySelector('.ba-divider');
        const rect = container.getBoundingClientRect();
        
        let posX = x - rect.left;
        if (posX < 0) posX = 0;
        if (posX > rect.width) posX = rect.width;
        
        afterImage.style.clipPath = `polygon(0 0, ${posX}px 0, ${posX}px 100%, 0 100%)`;
        divider.style.left = `${posX}px`;
        
        // La barra blanca se maneja con border-right en CSS, pero nos aseguramos aquí
        if(posX < rect.width) {
            afterImage.style.borderRightWidth = '4px'; // Grosor barra blanca
        } else {
            afterImage.style.borderRightWidth = '0px';
        }
    };

    document.addEventListener('mousedown', (e) => {
        const container = e.target.closest('.ba-compare');
        if (container) {
            e.preventDefault();
            activeContainer = container;
            updateSlider(e.clientX, container);
        }
    });
    document.addEventListener('mousemove', (e) => {
        if (activeContainer) {
            e.preventDefault();
            updateSlider(e.clientX, activeContainer);
        }
    });
    document.addEventListener('mouseup', () => { activeContainer = null; });

    document.addEventListener('touchstart', (e) => {
        const container = e.target.closest('.ba-compare');
        if (container) {
            e.stopPropagation();
            activeContainer = container;
            updateSlider(e.touches[0].clientX, container);
        }
    }, { passive: false });
    document.addEventListener('touchmove', (e) => {
        if (activeContainer) {
            e.preventDefault();
            e.stopPropagation();
            updateSlider(e.touches[0].clientX, activeContainer);
        }
    }, { passive: false });
    document.addEventListener('touchend', () => { activeContainer = null; });
    
    const initSliders = () => {
        document.querySelectorAll('.ba-compare').forEach(container => {
            const rect = container.getBoundingClientRect();
            if(rect.width > 0) {
                const mid = rect.width / 2;
                const afterImage = container.querySelector('.ba-after');
                const divider = container.querySelector('.ba-divider');
                if(afterImage && divider) {
                    afterImage.style.clipPath = `polygon(0 0, ${mid}px 0, ${mid}px 100%, 0 100%)`;
                    divider.style.left = `${mid}px`;
                }
            }
        });
    };
    setTimeout(initSliders, 100);
    window.addEventListener('resize', initSliders);

    AOS.init({ duration: 800, offset: 100, once: true });
});