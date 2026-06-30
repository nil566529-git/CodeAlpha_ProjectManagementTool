import Project from "../models/Project.js";
import Task from "../models/Task.js";

export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Project name is required" });

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: "Could not create project", error: error.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate("owner", "name email avatarColor")
      .populate("members", "name email avatarColor")
      .sort({ updatedAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch projects", error: error.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email avatarColor")
      .populate("members", "name email avatarColor");

    if (!project) return res.status(404).json({ message: "Project not found" });

    const isMember = project.members.some((m) => m._id.equals(req.user._id));
    if (!isMember) return res.status(403).json({ message: "You don't have access to this project" });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch project", error: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the owner can update this project" });
    }

    const { name, description, columns } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (columns) project.columns = columns;

    await project.save();
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "Could not update project", error: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the owner can delete this project" });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete project", error: error.message });
  }
};

export const addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the owner can add members" });
    }

    if (!project.members.includes(userId)) {
      project.members.push(userId);
      await project.save();
    }

    const updated = await Project.findById(project._id)
      .populate("owner", "name email avatarColor")
      .populate("members", "name email avatarColor");

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Could not add member", error: error.message });
  }
};

export const removeMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the owner can remove members" });
    }
    if (userId === project.owner.toString()) {
      return res.status(400).json({ message: "Cannot remove the project owner" });
    }

    project.members = project.members.filter((m) => m.toString() !== userId);
    await project.save();

    const updated = await Project.findById(project._id)
      .populate("owner", "name email avatarColor")
      .populate("members", "name email avatarColor");

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Could not remove member", error: error.message });
  }
};
