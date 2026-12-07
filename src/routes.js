import express from 'express';

import { indexPage } from './controllers/index.js';
import { categoriesPage, categoryDetailsPage, assignCategoriesForm, processAssignCategoriesForm, newCategoryForm, processNewCategoryForm, editCategoryForm, categoryValidation, processEditCategoryForm } from './controllers/categories.js';
import { newOrganizationForm, organizationsPage, processNewOrganizationForm, organizationDetailsPage, organizationValidation, editOrganizationForm, processEditOrganizationForm } from './controllers/organizations.js';
import { projectsPage, projectDetailsPage, processNewProjectForm, newProjectForm, projectValidation, editProjectForm, processEditProjectForm, assignUserToProjectController, removeUserFromProjectController } from './controllers/projects.js';
import { userRegistrationForm, processUserRegistrationForm, loginForm, processLoginForm, processLogout, loginValidation, registerValidation, requireLogin, dashboard, requireRole, usersPage } from './controllers/users.js';
import { errorsPage } from './controllers/errors.js';

const router = express.Router();

router.get('/', indexPage);

// Organization routes
router.get('/organizations', organizationsPage);
router.get('/organization/:id', organizationDetailsPage);
router.get('/new-organization', requireRole('admin'), newOrganizationForm);
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);
router.get('/edit-organization/:id', requireRole('admin'), editOrganizationForm);
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganizationForm);

// Project routes
router.get('/projects', projectsPage);
router.get('/project/:id', projectDetailsPage);
router.get('/new-project', requireRole('admin'), newProjectForm);
router.post('/new-project', requireRole('admin'),projectValidation, processNewProjectForm);
router.get('/edit-project/:id', requireRole('admin'), editProjectForm);
router.post('/edit-project/:id', requireRole('admin'), projectValidation, processEditProjectForm);
router.post('/project/:id/volunteer', requireLogin, assignUserToProjectController);
router.post('/project/:id/unvolunteer', requireLogin, removeUserFromProjectController);

// Category routes
router.get('/categories', categoriesPage);
router.get('/category/:id', categoryDetailsPage);
router.get('/new-category', requireRole('admin'), newCategoryForm);
router.post('/new-category/', requireRole('admin'),categoryValidation, processNewCategoryForm);
router.get('/edit-category/:id', requireRole('admin'), editCategoryForm)
router.post('/edit-category/:id', requireRole('admin'), categoryValidation, processEditCategoryForm)
router.get('/assign-categories/:projectId', requireRole('admin'),assignCategoriesForm);
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm);

// Registration routes
router.get('/register', userRegistrationForm);
router.post('/register', registerValidation, processUserRegistrationForm);

// Login/logout routes
router.get('/login', loginForm);
router.post('/login', loginValidation, processLoginForm);
router.get('/logout', processLogout);

// Dashboard route
router.get('/dashboard', requireLogin, dashboard);
router.post('/project/:id/unvolunteer', requireLogin, removeUserFromProjectController);
router.get('/users', requireRole('admin'), usersPage);

// error-handling routes
router.get('/test-error', errorsPage);

export default router;