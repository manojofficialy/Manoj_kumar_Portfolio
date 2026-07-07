// Applications functionality
let applications = [];

// Load applications
async function loadApplications() {
    try {
        const response = await fetch(`${API_BASE}/applications`);
        applications = await response.json();
        populateApplicationsTable();
    } catch (error) {
        console.error('Error loading applications:', error);
        showAlert('Error loading applications', 'danger');
    }
}

// Populate applications table
function populateApplicationsTable() {
    const tbody = document.querySelector('#applicationsTable tbody');
    tbody.innerHTML = '';
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No applications found</td></tr>';
        return;
    }
    
    applications.forEach(application => {
        const statusClass = `status-${application.status.toLowerCase()}`;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${application._id || application.id}</td>
            <td>${application.job.position} (${application.job.company.name})</td>
            <td>${application.applicant.name} (${application.applicant.rollNo})</td>
            <td><span class="${statusClass}">${application.status}</span></td>
            <td>${new Date(application.appliedDate).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-primary" onclick="viewApplication('${application._id || application.id}')">View</button>
                <button class="btn btn-secondary" onclick="updateApplicationStatus('${application._id || application.id}')">Update Status</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// View application details
function viewApplication(applicationId) {
    const application = applications.find(a => (a._id || a.id) === applicationId);
    if (application) {
        alert(`Application Details:\n\nJob: ${application.job.position} at ${application.job.company.name}\nApplicant: ${application.applicant.name} (${application.applicant.rollNo})\nStatus: ${application.status}\nApplied Date: ${new Date(application.appliedDate).toLocaleDateString()}\nApplicant Email: ${application.applicant.email}\nApplicant Phone: ${application.applicant.phone || 'N/A'}`);
    }
}

// Update application status
async function updateApplicationStatus(applicationId) {
    const application = applications.find(a => (a._id || a.id) === applicationId);
    if (application) {
        const newStatus = prompt('Enter new status (Pending, Reviewed, Accepted, Rejected):', application.status);
        
        if (newStatus && ['Pending', 'Reviewed', 'Accepted', 'Rejected'].includes(newStatus)) {
            try {
                const response = await fetch(`${API_BASE}/applications/${applicationId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ status: newStatus })
                });
                
                if (response.ok) {
                    showAlert('Application status updated successfully!', 'success');
                    loadApplications();
                } else {
                    const error = await response.json();
                    showAlert(error.message || 'Error updating application status', 'danger');
                }
            } catch (error) {
                console.error('Error updating application status:', error);
                showAlert('Error updating application status', 'danger');
            }
        } else if (newStatus) {
            showAlert('Invalid status. Please use: Pending, Reviewed, Accepted, or Rejected', 'danger');
        }
    }
}