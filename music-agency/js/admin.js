// Admin Panel JavaScript
class AdminPanel {
    constructor() {
        this.database = database;
        this.currentEditId = null;
        this.currentEditType = null;
        this.init();
    }

    init() {
        this.loadStats();
        this.setupTabs();
        this.loadGroups();
        this.loadConcerts();
        this.loadGroupTypes();
        this.setupEventListeners();
        this.setupImageUpload();
    }

    loadStats() {
        const stats = this.database.getStats();
        
        document.getElementById('totalGroups').textContent = stats.totalGroups;
        document.getElementById('ourGroups').textContent = stats.ourGroups;
        document.getElementById('totalConcerts').textContent = stats.totalConcerts;
        document.getElementById('upcomingConcerts').textContent = stats.upcomingConcerts;
        document.getElementById('pastConcerts').textContent = stats.pastConcerts;
        document.getElementById('totalMembers').textContent = stats.totalMembers;
        document.getElementById('groupTypes').textContent = stats.groupTypes;
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                
                // Aktif tab'ı değiştir
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(`${tabId}-tab`).classList.add('active');
                
                // Her tab'a özel yüklemeler
                if (tabId === 'groups') this.loadGroups();
                if (tabId === 'concerts') this.loadConcerts();
                if (tabId === 'settings') this.loadSettings();
                if (tabId === 'types') this.loadGroupTypes();
            });
        });
    }

    setupEventListeners() {
        // Grup formu
        const groupForm = document.getElementById('groupForm');
        if (groupForm) {
            groupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveGroup();
            });
        }

        // Konser formu
        const concertForm = document.getElementById('concertForm');
        if (concertForm) {
            concertForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveConcert();
            });
        }

        // Grup türü formu
        const typeForm = document.getElementById('typeForm');
        if (typeForm) {
            typeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveGroupType();
            });
        }

        // Ayarlar formu
        const settingsForm = document.getElementById('settingsForm');
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }

        // Modal kapatma
        document.querySelectorAll('.modal-close, .modal .btn-outline').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModal();
            });
        });

        // Dışarı tıklayarak modal kapatma
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        });

        // Dinamik alan ekleme (diskografi ve üyeler için)
        document.getElementById('addDiscography').addEventListener('click', () => {
            this.addDiscographyField();
        });

        document.getElementById('addMember').addEventListener('click', () => {
            this.addMemberField();
        });
    }

    setupImageUpload() {
        // Logo yükleme
        const logoUpload = document.getElementById('groupLogoUpload');
        if (logoUpload) {
            logoUpload.addEventListener('change', (e) => {
                this.previewImage(e.target.files[0], 'logoPreview');
            });
        }

        // Resim yükleme
        const imageUpload = document.getElementById('groupImageUpload');
        if (imageUpload) {
            imageUpload.addEventListener('change', (e) => {
                this.previewImage(e.target.files[0], 'imagePreview');
            });
        }

        // Üye resim yükleme
        const memberImageUpload = document.getElementById('memberImageUpload');
        if (memberImageUpload) {
            memberImageUpload.addEventListener('change', (e) => {
                this.previewImage(e.target.files[0], 'memberImagePreview');
            });
        }
    }

    previewImage(file, previewId) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById(previewId);
            if (preview) {
                preview.innerHTML = `
                    <div class="preview-item">
                        <img src="${e.target.result}" alt="Preview">
                        <button type="button" class="remove-btn" onclick="this.parentElement.remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            }
        };
        reader.readAsDataURL(file);
    }

    // Diskografi alanı ekleme
    addDiscographyField() {
        const container = document.getElementById('discographyFields');
        const div = document.createElement('div');
        div.className = 'discography-field';
        div.style.display = 'flex';
        div.style.gap = '10px';
        div.style.marginBottom = '10px';
        div.innerHTML = `
            <input type="text" placeholder="Albüm adı" class="discography-title" style="flex: 1;">
            <input type="text" placeholder="Yıl" class="discography-year" style="width: 100px;">
            <select class="discography-type" style="width: 150px;">
                <option value="Single">Single</option>
                <option value="EP">EP</option>
                <option value="Full-length">Full-length</option>
                <option value="Demo">Demo</option>
            </select>
            <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="padding: 5px 10px;">
                <i class="fas fa-times"></i>
            </button>
        `;
        container.appendChild(div);
    }

    // Üye alanı ekleme
    addMemberField() {
        const container = document.getElementById('memberFields');
        const div = document.createElement('div');
        div.className = 'member-field';
        div.style.display = 'flex';
        div.style.gap = '10px';
        div.style.marginBottom = '10px';
        div.innerHTML = `
            <input type="text" placeholder="Üye adı" class="member-name" style="flex: 1;">
            <input type="text" placeholder="Rol" class="member-role" style="flex: 1;">
            <input type="text" placeholder="Resim URL" class="member-image" style="flex: 2;">
            <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="padding: 5px 10px;">
                <i class="fas fa-times"></i>
            </button>
        `;
        container.appendChild(div);
    }

    // GRUP İŞLEMLERİ
    loadGroups() {
        const groups = this.database.getAllGroups();
        const groupsTable = document.getElementById('groupsTable');
        
        if (!groupsTable) return;
        
        groupsTable.innerHTML = '';
        
        groups.forEach(group => {
            const groupType = this.database.getAllGroupTypes().find(t => t.id === group.type);
            const typeName = groupType ? groupType.name : group.type;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 40px; height: 40px; border-radius: 50%; overflow: hidden;">
                            <img src="${group.logo}" alt="${group.name}" style="width: 100%; height: 100%; object-fit: cover;">
                        </div>
                        <strong>${group.name}</strong>
                    </div>
                </td>
                <td>${group.genre}</td>
                <td><span class="group-tag">${typeName}</span></td>
                <td>${group.location}</td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn edit-btn" onclick="adminPanel.editGroup('${group.id}')">
                            <i class="fas fa-edit"></i> Düzenle
                        </button>
                        <button class="action-btn delete-btn" onclick="adminPanel.deleteGroup('${group.id}')">
                            <i class="fas fa-trash"></i> Sil
                        </button>
                    </div>
                </td>
            `;
            groupsTable.appendChild(row);
        });
    }

    saveGroup() {
        const form = document.getElementById('groupForm');
        
        // Diskografi verilerini topla
        const discographyFields = document.querySelectorAll('.discography-field');
        const discography = Array.from(discographyFields).map(field => ({
            title: field.querySelector('.discography-title').value,
            year: field.querySelector('.discography-year').value,
            type: field.querySelector('.discography-type').value
        })).filter(item => item.title && item.year);

        // Üye verilerini topla
        const memberFields = document.querySelectorAll('.member-field');
        const membersList = Array.from(memberFields).map(field => ({
            name: field.querySelector('.member-name').value,
            role: field.querySelector('.member-role').value,
            image: field.querySelector('.member-image').value || 'images/members/default.jpg'
        })).filter(member => member.name && member.role);

        const groupData = {
            id: this.currentEditId || this.database.generateId('group_'),
            name: document.getElementById('groupName').value,
            genre: document.getElementById('groupGenre').value,
            founded: document.getElementById('groupFounded').value,
            members: document.getElementById('groupMembers').value,
            location: document.getElementById('groupLocation').value,
            type: document.getElementById('groupType').value,
            logo: document.getElementById('groupLogoUrl').value || 'images/logos/default.png',
            image: document.getElementById('groupImageUrl').value || 'images/groups/default.jpg',
            description: document.getElementById('groupDescription').value,
            discography: discography,
            membersList: membersList
        };

        let success;
        if (this.currentEditId) {
            success = this.database.updateGroup(this.currentEditId, groupData);
        } else {
            success = this.database.addGroup(groupData);
        }

        if (success) {
            this.showMessage('Grup başarıyla kaydedildi!', 'success');
            this.resetGroupForm();
            this.loadGroups();
            this.closeModal();
        } else {
            this.showMessage('Grup kaydedilirken bir hata oluştu!', 'error');
        }
    }

    editGroup(id) {
        const group = this.database.getGroup(id);
        if (!group) return;
        
        this.currentEditId = id;
        this.currentEditType = 'group';
        
        // Temel bilgileri doldur
        document.getElementById('groupName').value = group.name || '';
        document.getElementById('groupGenre').value = group.genre || '';
        document.getElementById('groupFounded').value = group.founded || '';
        document.getElementById('groupMembers').value = group.members || '';
        document.getElementById('groupLocation').value = group.location || '';
        document.getElementById('groupType').value = group.type || '';
        document.getElementById('groupLogoUrl').value = group.logo || '';
        document.getElementById('groupImageUrl').value = group.image || '';
        document.getElementById('groupDescription').value = group.description || '';
        
        // Diskografi alanlarını doldur
        const discographyContainer = document.getElementById('discographyFields');
        discographyContainer.innerHTML = '';
        if (group.discography && group.discography.length > 0) {
            group.discography.forEach(item => {
                this.addDiscographyField();
                const fields = discographyContainer.lastElementChild;
                fields.querySelector('.discography-title').value = item.title || '';
                fields.querySelector('.discography-year').value = item.year || '';
                fields.querySelector('.discography-type').value = item.type || 'Single';
            });
        }
        
        // Üye alanlarını doldur
        const memberContainer = document.getElementById('memberFields');
        memberContainer.innerHTML = '';
        if (group.membersList && group.membersList.length > 0) {
            group.membersList.forEach(member => {
                this.addMemberField();
                const fields = memberContainer.lastElementChild;
                fields.querySelector('.member-name').value = member.name || '';
                fields.querySelector('.member-role').value = member.role || '';
                fields.querySelector('.member-image').value = member.image || '';
            });
        }
        
        // Modal'ı aç
        this.openModal('groupModal');
    }

    deleteGroup(id) {
        if (confirm('Bu grubu silmek istediğinize emin misiniz? Bu işlem geri alınamaz!')) {
            const success = this.database.deleteGroup(id);
            if (success) {
                this.showMessage('Grup başarıyla silindi!', 'success');
                this.loadGroups();
            } else {
                this.showMessage('Grup silinirken bir hata oluştu!', 'error');
            }
        }
    }

    resetGroupForm() {
        this.currentEditId = null;
        this.currentEditType = null;
        document.getElementById('groupForm').reset();
        document.getElementById('discographyFields').innerHTML = '';
        document.getElementById('memberFields').innerHTML = '';
        document.getElementById('logoPreview').innerHTML = '';
        document.getElementById('imagePreview').innerHTML = '';
    }

    // KONSER İŞLEMLERİ
    loadConcerts() {
        const concerts = this.database.getAllConcerts();
        const concertsTable = document.getElementById('concertsTable');
        
        if (!concertsTable) return;
        
        concertsTable.innerHTML = '';
        
        concerts.forEach(concert => {
            const date = new Date(concert.date);
            const formattedDate = date.toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            
            const groups = concert.groups.map(groupId => {
                const group = this.database.getGroup(groupId);
                return group ? group.name : groupId;
            }).join(', ');
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${concert.title}</strong></td>
                <td>${formattedDate}</td>
                <td>${concert.time}</td>
                <td>${concert.venue}</td>
                <td>${groups}</td>
                <td>
                    <span class="concert-status ${concert.status}">
                        ${concert.status === 'confirmed' ? 'Onaylandı' : 'Beklemede'}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn edit-btn" onclick="adminPanel.editConcert('${concert.id}')">
                            <i class="fas fa-edit"></i> Düzenle
                        </button>
                        <button class="action-btn delete-btn" onclick="adminPanel.deleteConcert('${concert.id}')">
                            <i class="fas fa-trash"></i> Sil
                        </button>
                    </div>
                </td>
            `;
            concertsTable.appendChild(row);
        });
    }

    saveConcert() {
        const form = document.getElementById('concertForm');
        
        // Grupları topla (multi-select)
        const groupSelect = document.getElementById('concertGroups');
        const selectedGroups = Array.from(groupSelect.selectedOptions).map(option => option.value);
        
        const concertData = {
            id: this.currentEditId || this.database.generateId('concert_'),
            title: document.getElementById('concertTitle').value,
            date: document.getElementById('concertDate').value,
            time: document.getElementById('concertTime').value,
            venue: document.getElementById('concertVenue').value,
            groups: selectedGroups,
            tags: document.getElementById('concertTags').value.split(',').map(tag => tag.trim()).filter(tag => tag),
            status: document.getElementById('concertStatus').value,
            ticketLink: document.getElementById('ticketLink').value,
            description: document.getElementById('concertDescription').value,
            ageLimit: document.getElementById('ageLimit').value,
            duration: document.getElementById('concertDuration').value,
            isPast: document.getElementById('concertDate').value < new Date().toISOString().split('T')[0]
        };

        let success;
        if (this.currentEditId) {
            success = this.database.updateConcert(this.currentEditId, concertData);
        } else {
            success = this.database.addConcert(concertData);
        }

        if (success) {
            this.showMessage('Konser başarıyla kaydedildi!', 'success');
            this.resetConcertForm();
            this.loadConcerts();
            this.closeModal();
        } else {
            this.showMessage('Konser kaydedilirken bir hata oluştu!', 'error');
        }
    }

    editConcert(id) {
        const concert = this.database.getConcert(id);
        if (!concert) return;
        
        this.currentEditId = id;
        this.currentEditType = 'concert';
        
        // Formu doldur
        document.getElementById('concertTitle').value = concert.title || '';
        document.getElementById('concertDate').value = concert.date || '';
        document.getElementById('concertTime').value = concert.time || '';
        document.getElementById('concertVenue').value = concert.venue || '';
        document.getElementById('concertTags').value = concert.tags ? concert.tags.join(', ') : '';
        document.getElementById('concertStatus').value = concert.status || 'confirmed';
        document.getElementById('ticketLink').value = concert.ticketLink || '';
        document.getElementById('concertDescription').value = concert.description || '';
        document.getElementById('ageLimit').value = concert.ageLimit || '18+';
        document.getElementById('concertDuration').value = concert.duration || '';
        
        // Grup seçimlerini doldur
        const groupSelect = document.getElementById('concertGroups');
        Array.from(groupSelect.options).forEach(option => {
            option.selected = concert.groups.includes(option.value);
        });
        
        // Modal'ı aç
        this.openModal('concertModal');
    }

    deleteConcert(id) {
        if (confirm('Bu konseri silmek istediğinize emin misiniz? Bu işlem geri alınamaz!')) {
            const success = this.database.deleteConcert(id);
            if (success) {
                this.showMessage('Konser başarıyla silindi!', 'success');
                this.loadConcerts();
            } else {
                this.showMessage('Konser silinirken bir hata oluştu!', 'error');
            }
        }
    }

    resetConcertForm() {
        this.currentEditId = null;
        this.currentEditType = null;
        document.getElementById('concertForm').reset();
        const groupSelect = document.getElementById('concertGroups');
        Array.from(groupSelect.options).forEach(option => option.selected = false);
    }

    // GRUP TÜRÜ İŞLEMLERİ
    loadGroupTypes() {
        const types = this.database.getAllGroupTypes();
        const typesTable = document.getElementById('typesTable');
        const typeSelect = document.getElementById('groupType');
        const concertGroupSelect = document.getElementById('concertGroups');
        
        if (typesTable) {
            typesTable.innerHTML = '';
            
            types.forEach(type => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div style="width: 20px; height: 20px; border-radius: 50%; background: ${type.color};"></div>
                            <strong>${type.name}</strong>
                        </div>
                    </td>
                    <td><code>${type.id}</code></td>
                    <td style="color: ${type.color}">${type.color}</td>
                    <td>
                        <div class="table-actions">
                            <button class="action-btn edit-btn" onclick="adminPanel.editGroupType('${type.id}')">
                                <i class="fas fa-edit"></i> Düzenle
                            </button>
                            <button class="action-btn delete-btn" onclick="adminPanel.deleteGroupType('${type.id}')">
                                <i class="fas fa-trash"></i> Sil
                            </button>
                        </div>
                    </td>
                `;
                typesTable.appendChild(row);
            });
        }
        
        // Grup seçimleri için option'ları güncelle
        if (typeSelect) {
            typeSelect.innerHTML = '<option value="">Tür Seçin</option>';
            types.forEach(type => {
                const option = document.createElement('option');
                option.value = type.id;
                option.textContent = type.name;
                typeSelect.appendChild(option);
            });
        }
        
        if (concertGroupSelect) {
            // Önce mevcut grupları ekleyelim
            const groups = this.database.getAllGroups();
            concertGroupSelect.innerHTML = '';
            groups.forEach(group => {
                const option = document.createElement('option');
                option.value = group.id;
                option.textContent = group.name;
                concertGroupSelect.appendChild(option);
            });
        }
    }

    saveGroupType() {
        const form = document.getElementById('typeForm');
        
        const typeData = {
            id: this.currentEditId || document.getElementById('typeId').value.toLowerCase().replace(/[^a-z0-9-_]/g, '-'),
            name: document.getElementById('typeName').value,
            color: document.getElementById('typeColor').value
        };

        let success;
        if (this.currentEditId) {
            success = this.database.updateGroupType(this.currentEditId, typeData);
        } else {
            success = this.database.addGroupType(typeData);
        }

        if (success) {
            this.showMessage('Grup türü başarıyla kaydedildi!', 'success');
            this.resetTypeForm();
            this.loadGroupTypes();
            this.closeModal();
        } else {
            this.showMessage('Grup türü kaydedilirken bir hata oluştu!', 'error');
        }
    }

    editGroupType(id) {
        const type = this.database.getAllGroupTypes().find(t => t.id === id);
        if (!type) return;
        
        this.currentEditId = id;
        this.currentEditType = 'type';
        
        // Formu doldur
        document.getElementById('typeId').value = type.id;
        document.getElementById('typeName').value = type.name;
        document.getElementById('typeColor').value = type.color;
        
        // Modal'ı aç
        this.openModal('typeModal');
    }

    deleteGroupType(id) {
        if (confirm('Bu grup türünü silmek istediğinize emin misiniz?')) {
            const success = this.database.deleteGroupType(id);
            if (success) {
                this.showMessage('Grup türü başarıyla silindi!', 'success');
                this.loadGroupTypes();
            } else {
                this.showMessage('Bu türde gruplar bulunuyor. Önce bu grupları silin veya türünü değiştirin.', 'error');
            }
        }
    }

    resetTypeForm() {
        this.currentEditId = null;
        this.currentEditType = null;
        document.getElementById('typeForm').reset();
    }

    // AYARLAR
    loadSettings() {
        const settings = this.database.getSettings();
        
        document.getElementById('siteTitle').value = settings.siteTitle;
        document.getElementById('contactEmail').value = settings.contactEmail;
        document.getElementById('contactPhone').value = settings.contactPhone;
        document.getElementById('facebookUrl').value = settings.socialMedia.facebook;
        document.getElementById('instagramUrl').value = settings.socialMedia.instagram;
        document.getElementById('twitterUrl').value = settings.socialMedia.twitter;
        document.getElementById('youtubeUrl').value = settings.socialMedia.youtube;
        document.getElementById('heroImageUrl').value = settings.heroImage;
    }

    saveSettings() {
        const form = document.getElementById('settingsForm');
        
        const settings = {
            siteTitle: document.getElementById('siteTitle').value,
            contactEmail: document.getElementById('contactEmail').value,
            contactPhone: document.getElementById('contactPhone').value,
            socialMedia: {
                facebook: document.getElementById('facebookUrl').value,
                instagram: document.getElementById('instagramUrl').value,
                twitter: document.getElementById('twitterUrl').value,
                youtube: document.getElementById('youtubeUrl').value
            },
            heroImage: document.getElementById('heroImageUrl').value
        };

        const success = this.database.updateSettings(settings);
        
        if (success) {
            this.showMessage('Ayarlar başarıyla kaydedildi!', 'success');
        } else {
            this.showMessage('Ayarlar kaydedilirken bir hata oluştu!', 'error');
        }
    }

    // MODAL İŞLEMLERİ
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = 'auto';
        
        this.currentEditId = null;
        this.currentEditType = null;
        
        // Formları resetle
        this.resetGroupForm();
        this.resetConcertForm();
        this.resetTypeForm();
    }

    // MESAJ GÖSTERİMİ
    showMessage(message, type = 'info') {
        // Mevcut mesajları temizle
        document.querySelectorAll('.message-box').forEach(el => el.remove());
        
        const messageBox = document.createElement('div');
        messageBox.className = `message-box ${type}`;
        messageBox.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
                <span>${message}</span>
            </div>
            <button onclick="this.parentElement.remove()" style="background: none; border: none; color: inherit; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Stil
        messageBox.style.cssText = `
            position: fixed;
            top: 100px;
            right: 30px;
            background: ${type === 'success' ? 'rgba(42, 157, 143, 0.9)' : 'rgba(230, 57, 70, 0.9)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--border-radius-sm);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            z-index: 3000;
            backdrop-filter: blur(10px);
            border: 1px solid ${type === 'success' ? 'rgba(42, 157, 143, 0.3)' : 'rgba(230, 57, 70, 0.3)'};
            animation: slideIn 0.3s ease;
            max-width: 400px;
        `;
        
        document.body.appendChild(messageBox);
        
        // 5 saniye sonra kaldır
        setTimeout(() => {
            if (messageBox.parentElement) {
                messageBox.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (messageBox.parentElement) {
                        messageBox.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    // VERİ YEDEKLEME
    backupData() {
        const data = this.database.getData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `iconic-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('Veri yedeği başarıyla alındı!', 'success');
    }

    restoreData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (confirm('Mevcut verilerin üzerine yazılacak. Devam etmek istiyor musunuz?')) {
                        this.database.updateData(data);
                        this.showMessage('Veri başarıyla geri yüklendi!', 'success');
                        this.loadStats();
                        this.loadGroups();
                        this.loadConcerts();
                        this.loadGroupTypes();
                        this.loadSettings();
                    }
                } catch (error) {
                    this.showMessage('Geçersiz veri dosyası!', 'error');
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    }

    resetData() {
        if (confirm('Tüm veriler sıfırlanacak. Bu işlem geri alınamaz! Devam etmek istiyor musunuz?')) {
            this.database.updateData(this.database.getDefaultData());
            this.showMessage('Veriler başarıyla sıfırlandı!', 'success');
            this.loadStats();
            this.loadGroups();
            this.loadConcerts();
            this.loadGroupTypes();
            this.loadSettings();
        }
    }
}

// Admin panelini başlat
const adminPanel = new AdminPanel();

// Global fonksiyonlar
function openModal(modalId) {
    adminPanel.openModal(modalId);
}

function closeModal() {
    adminPanel.closeModal();
}

function backupData() {
    adminPanel.backupData();
}

function restoreData() {
    adminPanel.restoreData();
}

function resetData() {
    adminPanel.resetData();
}

// CSS animasyonları için style ekle
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);