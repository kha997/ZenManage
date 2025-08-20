import express from 'express';
import { Project } from '../models/Project';
import { User } from '../models/User';
import { auth } from '../middleware/auth';
import { adminAuth } from '../middleware/adminAuth';

const router = express.Router();

// Get all projects
router.get('/', auth, async (req, res) => {
  try {
    console.log('=== GET PROJECTS START ===');
    console.log('User ID:', req.user?.id);
    console.log('User role:', req.user?.role);

    let query = {};
    
    // If user is not admin, only show projects they're assigned to or created
    if (req.user?.role !== 'admin' && req.user?.role !== 'superadmin') {
      query = {
        $or: [
          { createdBy: req.user?.id },
          { assignedTo: req.user?.id },
          { teamMembers: req.user?.id }
        ]
      };
      console.log('Non-admin user - filtering projects with query:', query);
    } else {
      console.log('Admin user - showing all projects');
    }

    const projects = await Project.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('teamMembers', 'name email')
      .sort({ createdAt: -1 });

    console.log('✅ Projects loaded successfully');
    console.log('Projects count:', projects.length);
    console.log('Projects data:', projects.map(p => ({
      id: p._id,
      name: p.name,
      module: p.module,
      status: p.status,
      createdBy: p.createdBy?.name,
      assignedTo: p.assignedTo?.name,
      teamMembers: p.teamMembers?.length
    })));

    res.json({ projects });
  } catch (error) {
    console.error('❌ Failed to get projects:', error);
    res.status(500).json({ error: 'Failed to get projects' });
  }
});

// Get project by ID
router.get('/:id', auth, async (req, res) => {
  try {
    console.log('=== GET PROJECT BY ID START ===');
    console.log('Project ID:', req.params.id);
    console.log('User ID:', req.user?.id);

    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('teamMembers', 'name email');

    if (!project) {
      console.error('❌ Project not found');
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has access to this project
    const hasAccess = req.user?.role === 'admin' || 
                     req.user?.role === 'superadmin' ||
                     project.createdBy?._id.toString() === req.user?.id ||
                     project.assignedTo?._id.toString() === req.user?.id ||
                     project.teamMembers?.some(member => member._id.toString() === req.user?.id);

    if (!hasAccess) {
      console.error('❌ Access denied to project');
      return res.status(403).json({ error: 'Access denied' });
    }

    console.log('✅ Project loaded successfully');
    console.log('Project data:', {
      id: project._id,
      name: project.name,
      module: project.module,
      status: project.status,
      createdBy: project.createdBy?.name,
      assignedTo: project.assignedTo?.name
    });

    res.json({ project });
  } catch (error) {
    console.error('❌ Failed to get project:', error);
    res.status(500).json({ error: 'Failed to get project' });
  }
});

// Create new project
router.post('/', auth, async (req, res) => {
  try {
    console.log('=== CREATE PROJECT START ===');
    console.log('User ID:', req.user?.id);
    console.log('Request body:', req.body);

    const {
      name,
      description,
      module,
      location,
      startDate,
      endDate,
      teamMembers,
      assignedTo,
      templateId
    } = req.body;

    // Validation
    if (!name || !description || !module || !startDate || !endDate) {
      console.error('❌ Validation failed - missing required fields');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (module === 'construction' && !location) {
      console.error('❌ Validation failed - construction project requires location');
      return res.status(400).json({ error: 'Location is required for construction projects' });
    }

    if (new Date(endDate) <= new Date(startDate)) {
      console.error('❌ Validation failed - invalid date range');
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    // Validate assigned user exists
    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        console.error('❌ Assigned user not found:', assignedTo);
        return res.status(400).json({ error: 'Assigned user not found' });
      }
      console.log('✅ Assigned user validated:', assignedUser.name);
    }

    // Validate team members exist
    if (teamMembers && teamMembers.length > 0) {
      const teamUsers = await User.find({ _id: { $in: teamMembers } });
      if (teamUsers.length !== teamMembers.length) {
        console.error('❌ Some team members not found');
        return res.status(400).json({ error: 'Some team members not found' });
      }
      console.log('✅ Team members validated:', teamUsers.map(u => u.name));
    }

    const projectData = {
      name,
      description,
      module,
      location: location || undefined,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: 'planning',
      createdBy: req.user?.id,
      assignedTo: assignedTo || undefined,
      teamMembers: teamMembers || [],
      templateId: templateId || undefined
    };

    console.log('=== PROJECT DATA TO BE SAVED ===');
    console.log('Project data:', projectData);

    const project = new Project(projectData);
    await project.save();

    // Populate the created project
    await project.populate('createdBy', 'name email');
    await project.populate('assignedTo', 'name email');
    await project.populate('teamMembers', 'name email');

    console.log('✅ Project created successfully');
    console.log('Created project:', {
      id: project._id,
      name: project.name,
      module: project.module,
      createdBy: project.createdBy?.name,
      assignedTo: project.assignedTo?.name,
      teamMembers: project.teamMembers?.length
    });

    res.status(201).json({ project });
  } catch (error) {
    console.error('❌ Failed to create project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// Update project
router.put('/:id', auth, async (req, res) => {
  try {
    console.log('=== UPDATE PROJECT START ===');
    console.log('Project ID:', req.params.id);
    console.log('User ID:', req.user?.id);
    console.log('Update data:', req.body);

    const project = await Project.findById(req.params.id);
    if (!project) {
      console.error('❌ Project not found');
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has permission to update
    const canUpdate = req.user?.role === 'admin' || 
                     req.user?.role === 'superadmin' ||
                     project.createdBy?.toString() === req.user?.id ||
                     project.assignedTo?.toString() === req.user?.id;

    if (!canUpdate) {
      console.error('❌ Access denied to update project');
      return res.status(403).json({ error: 'Access denied' });
    }

    const {
      name,
      description,
      module,
      location,
      startDate,
      endDate,
      status,
      teamMembers,
      assignedTo
    } = req.body;

    // Validate dates if provided
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      console.error('❌ Validation failed - invalid date range');
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    // Validate assigned user if provided
    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        console.error('❌ Assigned user not found:', assignedTo);
        return res.status(400).json({ error: 'Assigned user not found' });
      }
      console.log('✅ Assigned user validated:', assignedUser.name);
    }

    // Validate team members if provided
    if (teamMembers && teamMembers.length > 0) {
      const teamUsers = await User.find({ _id: { $in: teamMembers } });
      if (teamUsers.length !== teamMembers.length) {
        console.error('❌ Some team members not found');
        return res.status(400).json({ error: 'Some team members not found' });
      }
      console.log('✅ Team members validated:', teamUsers.map(u => u.name));
    }

    // Update fields
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    if (module !== undefined) project.module = module;
    if (location !== undefined) project.location = location;
    if (startDate !== undefined) project.startDate = new Date(startDate);
    if (endDate !== undefined) project.endDate = new Date(endDate);
    if (status !== undefined) project.status = status;
    if (teamMembers !== undefined) project.teamMembers = teamMembers;
    if (assignedTo !== undefined) project.assignedTo = assignedTo;

    await project.save();

    // Populate the updated project
    await project.populate('createdBy', 'name email');
    await project.populate('assignedTo', 'name email');
    await project.populate('teamMembers', 'name email');

    console.log('✅ Project updated successfully');
    console.log('Updated project:', {
      id: project._id,
      name: project.name,
      status: project.status,
      assignedTo: project.assignedTo?.name
    });

    res.json({ project });
  } catch (error) {
    console.error('❌ Failed to update project:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    console.log('=== DELETE PROJECT START ===');
    console.log('Project ID:', req.params.id);
    console.log('User ID:', req.user?.id);

    const project = await Project.findById(req.params.id);
    if (!project) {
      console.error('❌ Project not found');
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has permission to delete
    const canDelete = req.user?.role === 'admin' || 
                     req.user?.role === 'superadmin' ||
                     project.createdBy?.toString() === req.user?.id;

    if (!canDelete) {
      console.error('❌ Access denied to delete project');
      return res.status(403).json({ error: 'Access denied' });
    }

    await Project.findByIdAndDelete(req.params.id);

    console.log('✅ Project deleted successfully');
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('❌ Failed to delete project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Get project templates
router.get('/templates/list', auth, async (req, res) => {
  try {
    console.log('=== GET PROJECT TEMPLATES START ===');
    console.log('User ID:', req.user?.id);

    // For now, return mock templates since template functionality is not fully implemented
    const mockTemplates = [
      {
        _id: 'template1',
        name: 'Basic Construction Project',
        description: 'Standard construction project template with common tasks',
        module: 'construction',
        tasks: [
          { title: 'Site Survey', duration: 3, priority: 'high' },
          { title: 'Foundation Work', duration: 7, priority: 'high' },
          { title: 'Structure Building', duration: 14, priority: 'medium' },
          { title: 'Finishing Work', duration: 10, priority: 'medium' }
        ]
      },
      {
        _id: 'template2',
        name: 'Design Project Template',
        description: 'Template for design projects with creative workflow',
        module: 'design',
        tasks: [
          { title: 'Requirements Gathering', duration: 2, priority: 'high' },
          { title: 'Concept Design', duration: 5, priority: 'high' },
          { title: 'Design Review', duration: 3, priority: 'medium' },
          { title: 'Final Design', duration: 4, priority: 'medium' }
        ]
      },
      {
        _id: 'template3',
        name: 'Quality Control Template',
        description: 'Quality assurance and control project template',
        module: 'quality',
        tasks: [
          { title: 'Quality Planning', duration: 2, priority: 'high' },
          { title: 'Testing Phase', duration: 7, priority: 'high' },
          { title: 'Quality Review', duration: 3, priority: 'medium' },
          { title: 'Documentation', duration: 2, priority: 'low' }
        ]
      }
    ];

    console.log('✅ Project templates loaded');
    console.log('Templates count:', mockTemplates.length);

    res.json({ templates: mockTemplates });
  } catch (error) {
    console.error('❌ Failed to get project templates:', error);
    res.status(500).json({ error: 'Failed to get project templates' });
  }
});

export default router;