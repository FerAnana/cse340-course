import { getUpcomingProjects, getProjectDetails, createProject, updateProject } from '../models/projects.js';
import { getAllCategoriesOfAProject } from '../models/categories.js';
import { getAllOrganizations } from '../models/organization.js';
import { body, validationResult } from 'express-validator';
import { assignUserToProject, removeUserFromProject, isUserAssignedToProject } from '../models/users.js';

const projectValidation = [
    body('organizationId')
        .notEmpty()
        .withMessage("Project's organization is required")
        .isInt()
        .withMessage('Invalid organization selected'),
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required')
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),
    body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required')
        .isLength({ max: 200 })
        .withMessage('Location cannot exceed 200 characters'),
    body('date')
        .notEmpty()
        .withMessage('Date is required')
        .isISO8601()
        .withMessage('Date must be a valid date.')
];

const NUMBER_OF_UPCOMING_PROJECTS = 5;

const projectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    console.log(projects);

    const title = 'Upcoming Service Projects';
    res.render('projects', { title, projects });
};

const projectDetailsPage = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const categories = await getAllCategoriesOfAProject(projectId);
    const user = req.session?.user || null;
    const isVolunteered = user ? await isUserAssignedToProject(req.session.user.user_id, projectId) : false;

    const title = 'Project Details';
    res.render('project', { title, user, projectDetails, categories, isVolunteered });
}

const assignUserToProjectController = async (req, res) => {
    const projectId = req.params.id;
    const userId = req.session.user.user_id;

    try {
        const result = await assignUserToProject(userId, projectId);
        if (result) {
            req.flash('success', 'You have been assigned to the project successfully.');
            return res.redirect(`/project/${projectId}`);
        }
    } catch (error) {
        console.error('Error assigning user to project:', error);
        req.flash('error', 'An error occurred while assigning the user to the project.');
        return res.redirect(`/project/${projectId}`);
    }
};

const removeUserFromProjectController = async (req, res) => {
    const projectId = req.params.id;
    const userId = req.session.user.user_id;
    const redirectUrl = req.body.redirectTo === 'project' ? `/project/${projectId}` : '/dashboard';
    try {
        const result = await removeUserFromProject(userId, projectId);
        if (result) {
            req.flash('success', 'You have been removed from the project successfully.');
            return res.redirect(redirectUrl);
        }
    } catch (error) {
        console.error('Error removing user from project:', error);
        req.flash('error', 'An error occurred while removing the user from the project.');
        return res.redirect('/dashboard');
    }
};

const newProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Create a project';

    res.render('new-project', { title, organizations });
}

const processNewProjectForm = async (req, res) => {
    const results = validationResult(req);
    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const { organizationId, title, description, location, date } = req.body;
    await createProject(organizationId, title, description, location, date);

    req.flash('success', 'Project created successfully!');
    res.redirect('/projects');
};

const editProjectForm = async (req, res, next) => {
    try {
        const projectDetails = await getProjectDetails(req.params.id);
        if (!projectDetails) {
            req.flash('error', 'Project not found.');
            return res.redirect('/projects');
        }

        const organizations = await getAllOrganizations();
        const title = 'Edit project';

        res.render('edit-project', { title, projectDetails, organizations });
    } catch (error) {
        console.error('Error loading edit project form:', error);
        next(error);
    }
};

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;

    // Check for validation errors
    const results = validationResult(req);
    if (!results.isEmpty()) {
        // Validation failed - loop through errors
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        // Redirect back to the edit project form
        return res.redirect(`/edit-project/${projectId}`);
    }

    const { organizationId, title, description, location, date } = req.body;
    await updateProject(projectId, organizationId, title, description, location, date);

    // Set a success flash message
    req.flash('success', 'Project updated successfully!');
    res.redirect(`/project/${projectId}`);
}

export { projectsPage, projectDetailsPage, newProjectForm, processNewProjectForm, projectValidation, editProjectForm, processEditProjectForm, assignUserToProjectController, removeUserFromProjectController };