// Gruplar Sayfası JavaScript
class GroupsPage {
    constructor() {
        this.database = database;
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.loadAllGroups();
        this.setupFilterButtons();
        this.setupEventListeners();
    }

    loadAllGroups() {
        const groups = this.database.getAllGroups();
        const groupsGrid = document.getElementById('groupsGrid');
        
        if (!groupsGrid) return;
        
        groupsGrid.innerHTML = '';
        
        groups.forEach(group => {
            const groupType = this.database.getAllGroupTypes().find(t => t.id === group.type);
            const typeName = groupType ? groupType.name : group.type;
            const typeColor = groupType ? groupType.color : '#00b4d8';
            
            const groupElement = document.createElement('div');
            groupElement.className = 'group-card-logo';
            groupElement.setAttribute('data-type', group.type);
            groupElement.innerHTML = `
                <div class="group-logo-container" style="border-color: ${typeColor}">
                    <img src="${group.logo}" alt="${group.name}" class="group-logo-img">
                </div>
                <h3>${group.name}</h3>
                <p><i class="fas fa-music"></i> ${group.genre}</p>
                <div class="group-tags">
                    <span class="group-tag" style="background: ${this.hexToRgba(typeColor, 0.1)}; color: ${typeColor}; border-color: ${this.hexToRgba(typeColor, 0.2)}">
                        ${typeName}
                    </span>
                    <span class="group-tag">${group.location}</span>
                </div>
                <a href="group-detail.html?group=${group.id}" class="btn btn-outline">
                    Detaylı Bilgi <i class="fas fa-arrow-right"></i>
                </a>
            `;
            groupsGrid.appendChild(groupElement);
        });
    }

    setupFilterButtons() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const groupTypes = this.database.getAllGroupTypes();
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                this.filterGroups(filter);
                
                // Aktif butonu güncelle
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // Grup türlerine göre filtre butonları oluştur
        const filterContainer = document.querySelector('.filter-section .btn-group');
        if (filterContainer) {
            groupTypes.forEach(type => {
                const button = document.createElement('button');
                button.className = 'btn btn-outline filter-btn';
                button.setAttribute('data-filter', type.id);
                button.innerHTML = `<i class="fas fa-filter"></i> ${type.name}`;
                button.style.borderLeftColor = type.color;
                
                button.addEventListener('click', () => {
                    this.filterGroups(type.id);
                    
                    // Aktif butonu güncelle
                    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    button.classList.add('active');
                });
                
                filterContainer.appendChild(button);
            });
        }
    }

    filterGroups(filterType) {
        const groups = document.querySelectorAll('.group-card-logo');
        this.currentFilter = filterType;
        
        groups.forEach(group => {
            if (filterType === 'all' || group.getAttribute('data-type') === filterType) {
                group.style.display = 'block';
                setTimeout(() => {
                    group.style.opacity = '1';
                    group.style.transform = 'translateY(0)';
                }, 10);
            } else {
                group.style.opacity = '0';
                group.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    group.style.display = 'none';
                }, 300);
            }
        });
    }

    setupEventListeners() {
        // Mobil menü
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navLinks = document.getElementById('navLinks');
        
        if (mobileMenuBtn && navLinks) {
            mobileMenuBtn.addEventListener('click', () => {
                navLinks.classList.toggle('active');
                mobileMenuBtn.innerHTML = navLinks.classList.contains('active') 
                    ? '<i class="fas fa-times"></i>' 
                    : '<i class="fas fa-bars"></i>';
            });
            
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
                });
            });
        }
    }

    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
}

// Gruplar sayfasını başlat
if (document.getElementById('groupsGrid')) {
    const groupsPage = new GroupsPage();
}