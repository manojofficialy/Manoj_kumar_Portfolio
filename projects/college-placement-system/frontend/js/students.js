// Students functionality
document.getElementById('addStudentBtn').addEventListener('click', showAddStudentModal);
document.getElementById('studentForm').addEventListener('submit', handleStudentSubmit);

let students = [];
let editingStudentId = null;

// Load students
async function loadStudents() {
    try {
        const response = await fetch(`${API_BASE}/students`);
        students = await response.json();
        populateStudentsTable();
    } catch (error) {
        console.error('Error loading students:', error);
        showAlert('Error loading students', 'danger');
    }
}

// Populate students table
function populateStudentsTable() {
    const tbody = document.querySelector('#studentsTable tbody');
    tbody.innerHTML = '';
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No students found</td></tr>';
        return;
    }
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student._id || student.id}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.phone || 'N/A'}</td>
            <td>${student.rollNo || 'N/A'}</td>
            <td>
                <button class="btn btn-primary" onclick="viewStudent('${student._id || student.id}')">View</button>
                <button class="btn btn-secondary" onclick="editStudent('${student._id || student.id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteStudent('${student._id || student.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Show add student modal
function showAddStudentModal() {
    editingStudentId = null;
    document.getElementById('studentModalTitle').textContent = 'Add Student';
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('studentModal').style.display = 'flex';
}

// View student details
function viewStudent(studentId) {
    const student = students.find(s => (s._id || s.id) === studentId);
    if (student) {
        alert(`Student Details:\n\nName: ${student.name}\nEmail: ${student.email}\nPhone: ${student.phone}\nRoll No: ${student.rollNo}\nBio: ${student.bio || 'N/A'}\nSkills: ${student.skills ? student.skills.join(', ') : 'N/A'}`);
    }
}

// Edit student
function editStudent(studentId) {
    const student = students.find(s => (s._id || s.id) === studentId);
    if (student) {
        editingStudentId = studentId;
        document.getElementById('studentModalTitle').textContent = 'Edit Student';
        document.getElementById('studentId').value = studentId;
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentEmail').value = student.email;
        document.getElementById('studentPhone').value = student.phone || '';
        document.getElementById('studentRollNo').value = student.rollNo || '';
        document.getElementById('studentBio').value = student.bio || '';
        document.getElementById('studentSkills').value = student.skills ? student.skills.join(', ') : '';
        document.getElementById('studentLinkedIn').value = student.linkedIn || '';
        document.getElementById('studentGitHub').value = student.github || '';
        document.getElementById('studentPassword').required = false;
        document.getElementById('studentModal').style.display = 'flex';
    }
}

// Handle student form submission
async function handleStudentSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const studentData = {
        name: formData.get('studentName'),
        email: formData.get('studentEmail'),
        phone: formData.get('studentPhone'),
        rollNo: formData.get('studentRollNo'),
        bio: formData.get('studentBio'),
        skills: formData.get('studentSkills') ? formData.get('studentSkills').split(',').map(skill => skill.trim()) : [],
        linkedIn: formData.get('studentLinkedIn'),
        github: formData.get('studentGitHub')
    };
    
    // Only include password if provided (for edits)
    const password = formData.get('studentPassword');
    if (password) {
        studentData.password = password;
    }
    
    try {
        let response;
        if (editingStudentId) {
            // Update existing student
            response = await fetch(`${API_BASE}/students/${editingStudentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(studentData)
            });
        } else {
            // Create new student
            response = await fetch(`${API_BASE}/students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(studentData)
            });
        }
        
        if (response.ok) {
            document.getElementById('studentModal').style.display = 'none';
            showAlert(`Student ${editingStudentId ? 'updated' : 'added'} successfully!`, 'success');
            loadStudents();
        } else {
            const error = await response.json();
            showAlert(error.message || `Error ${editingStudentId ? 'updating' : 'adding'} student`, 'danger');
        }
    } catch (error) {
        console.error('Error saving student:', error);
        showAlert(`Error ${editingStudentId ? 'updating' : 'adding'} student`, 'danger');
    }
}

// Delete student
async function deleteStudent(studentId) {
    if (confirm('Are you sure you want to delete this student?')) {
        try {
            const response = await fetch(`${API_BASE}/students/${studentId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                showAlert('Student deleted successfully!', 'success');
                loadStudents();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Error deleting student', 'danger');
            }
        } catch (error) {
            console.error('Error deleting student:', error);
            showAlert('Error deleting student', 'danger');
        }
    }
}