// Teachers functionality
document.getElementById('addTeacherBtn').addEventListener('click', showAddTeacherModal);
document.getElementById('teacherForm').addEventListener('submit', handleTeacherSubmit);

let teachers = [];
let editingTeacherId = null;

// Load teachers
async function loadTeachers() {
    try {
        const response = await fetch(`${API_BASE}/teachers`);
        teachers = await response.json();
        populateTeachersTable();
    } catch (error) {
        console.error('Error loading teachers:', error);
        showAlert('Error loading teachers', 'danger');
    }
}

// Populate teachers table
function populateTeachersTable() {
    const tbody = document.querySelector('#teachersTable tbody');
    tbody.innerHTML = '';
    
    if (teachers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No teachers found</td></tr>';
        return;
    }
    
    teachers.forEach(teacher => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${teacher._id || teacher.id}</td>
            <td>${teacher.name}</td>
            <td>${teacher.email}</td>
            <td>${teacher.phone || 'N/A'}</td>
            <td>
                <button class="btn btn-primary" onclick="viewTeacher('${teacher._id || teacher.id}')">View</button>
                <button class="btn btn-secondary" onclick="editTeacher('${teacher._id || teacher.id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteTeacher('${teacher._id || teacher.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Show add teacher modal
function showAddTeacherModal() {
    editingTeacherId = null;
    document.getElementById('teacherModalTitle').textContent = 'Add Teacher';
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherId').value = '';
    document.getElementById('teacherModal').style.display = 'flex';
}

// View teacher details
function viewTeacher(teacherId) {
    const teacher = teachers.find(t => (t._id || t.id) === teacherId);
    if (teacher) {
        alert(`Teacher Details:\n\nName: ${teacher.name}\nEmail: ${teacher.email}\nPhone: ${teacher.phone || 'N/A'}`);
    }
}

// Edit teacher
function editTeacher(teacherId) {
    const teacher = teachers.find(t => (t._id || t.id) === teacherId);
    if (teacher) {
        editingTeacherId = teacherId;
        document.getElementById('teacherModalTitle').textContent = 'Edit Teacher';
        document.getElementById('teacherId').value = teacherId;
        document.getElementById('teacherName').value = teacher.name;
        document.getElementById('teacherEmail').value = teacher.email;
        document.getElementById('teacherPhone').value = teacher.phone || '';
        document.getElementById('teacherPassword').required = false;
        document.getElementById('teacherModal').style.display = 'flex';
    }
}

// Handle teacher form submission
async function handleTeacherSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const teacherData = {
        name: formData.get('teacherName'),
        email: formData.get('teacherEmail'),
        phone: formData.get('teacherPhone')
    };
    
    // Only include password if provided (for edits)
    const password = formData.get('teacherPassword');
    if (password) {
        teacherData.password = password;
    }
    
    try {
        let response;
        if (editingTeacherId) {
            // Update existing teacher
            response = await fetch(`${API_BASE}/teachers/${editingTeacherId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(teacherData)
            });
        } else {
            // Create new teacher
            response = await fetch(`${API_BASE}/teachers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(teacherData)
            });
        }
        
        if (response.ok) {
            document.getElementById('teacherModal').style.display = 'none';
            showAlert(`Teacher ${editingTeacherId ? 'updated' : 'added'} successfully!`, 'success');
            loadTeachers();
        } else {
            const error = await response.json();
            showAlert(error.message || `Error ${editingTeacherId ? 'updating' : 'adding'} teacher`, 'danger');
        }
    } catch (error) {
        console.error('Error saving teacher:', error);
        showAlert(`Error ${editingTeacherId ? 'updating' : 'adding'} teacher`, 'danger');
    }
}

// Delete teacher
async function deleteTeacher(teacherId) {
    if (confirm('Are you sure you want to delete this teacher?')) {
        try {
            const response = await fetch(`${API_BASE}/teachers/${teacherId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                showAlert('Teacher deleted successfully!', 'success');
                loadTeachers();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Error deleting teacher', 'danger');
            }
        } catch (error) {
            console.error('Error deleting teacher:', error);
            showAlert('Error deleting teacher', 'danger');
        }
    }
}