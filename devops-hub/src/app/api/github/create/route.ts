import { NextRequest, NextResponse } from "next/server";
import { createRepoWithFiles, GitHubNotConfiguredError, GitHubRequestError } from "@/lib/githubClient";
import type { ScaffoldFile } from "@/lib/types";

export async function POST(request: NextRequest) {
    let projectName: string;
    let scaffold: ScaffoldFile[];

    try {
        const body = await request.json();
        projectName = body.projectName;
        scaffold = body.scaffold;
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    if (!projectName || !Array.isArray(scaffold) || scaffold.length === 0) {
        return NextResponse.json({ error: "Missing 'projectName' or 'scaffold'" }, { status: 400 });
    }

    try {
        const repo = await createRepoWithFiles(projectName, scaffold);
        return NextResponse.json(repo);
    } catch (error) {
        if (error instanceof GitHubNotConfiguredError) {
            return NextResponse.json({ error: error.message }, { status: 501 });
        }
        if (error instanceof GitHubRequestError) {
            return NextResponse.json({ error: error.message }, { status: 502 });
        }
        console.error("Unexpected error creating GitHub repo:", error);
        return NextResponse.json({ error: "Failed to create GitHub repository" }, { status: 500 });
    }
}
