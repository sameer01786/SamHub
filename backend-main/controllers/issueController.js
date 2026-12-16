const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const Issue = require("../models/issueModel");

async function createIssue(req, res) {
  const body = req.body || {};
  const { title, description } = body;
  const repositoryId = body.repositoryId || body.repository;

  if (!title || !description || !repositoryId) {
    return res.status(400).json({
      error: "Title, description, and repository ID are required!",
    });
  }
  if (!mongoose.Types.ObjectId.isValid(repositoryId)) {
    return res.status(400).json({ error: "Invalid repository ID!" });
  }

  try {
    const repository = await Repository.findById(repositoryId);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found!" });
    }

    const issue = new Issue({
      title,
      description,
      repository: repository._id,
    });

    await issue.save();
    repository.issues.addToSet(issue._id);
    await repository.save();

    res.status(201).json(issue);
  } catch (err) {
    console.error("Error during issue creation : ", err.message);
    res.status(500).send("Server error");
  }
}

async function updateIssueById(req, res) {
  const { id } = req.params;
  const { title, description, status } = req.body || {};
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid issue ID!" });
  }

  try {
    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({ error: "Issue not found!" });
    }

    if (title !== undefined) {
      issue.title = title;
    }
    if (description !== undefined) {
      issue.description = description;
    }
    if (status !== undefined) {
      issue.status = status;
    }

    await issue.save();

    res.json(issue);
  } catch (err) {
    console.error("Error during issue updation : ", err.message);
    res.status(500).send("Server error");
  }
}

async function deleteIssueById(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid issue ID!" });
  }

  try {
    const issue = await Issue.findByIdAndDelete(id);

    if (!issue) {
      return res.status(404).json({ error: "Issue not found!" });
    }
    await Repository.updateOne(
      { _id: issue.repository },
      { $pull: { issues: issue._id } }
    );
    res.json({ message: "Issue deleted" });
  } catch (err) {
    console.error("Error during issue deletion : ", err.message);
    res.status(500).send("Server error");
  }
}

async function getAllIssues(req, res) {
  const { repositoryId } = req.query;
  if (repositoryId && !mongoose.Types.ObjectId.isValid(repositoryId)) {
    return res.status(400).json({ error: "Invalid repository ID!" });
  }

  try {
    const filter = repositoryId ? { repository: repositoryId } : {};
    const issues = await Issue.find(filter);
    res.status(200).json(issues);
  } catch (err) {
    console.error("Error during issue fetching : ", err.message);
    res.status(500).send("Server error");
  }
}

async function getIssueById(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid issue ID!" });
  }

  try {
    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({ error: "Issue not found!" });
    }

    res.json(issue);
  } catch (err) {
    console.error("Error during issue updation : ", err.message);
    res.status(500).send("Server error");
  }
}

module.exports = {
  createIssue,
  updateIssueById,
  deleteIssueById,
  getAllIssues,
  getIssueById,
};
