import {
  Container,
  EmptyState,
  Flex,
  Heading,
  Table,
  VStack,
} from "@chakra-ui/react"
import { useQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { FiSearch } from "react-icons/fi"
import { z } from "zod"

import { TestsService } from "@/client"
import AddTest from "@/components/Tests/AddTest"
import EditTest from "@/components/Tests/EditTest"
import DeleteTest from "@/components/Tests/DeleteTest"
import PendingItems from "@/components/Pending/PendingItems"
import {
  PaginationItems,
  PaginationNextTrigger,
  PaginationPrevTrigger,
  PaginationRoot,
} from "@/components/ui/pagination.tsx"

const testsSearchSchema = z.object({
  page: z.number().catch(1),
})

const PER_PAGE = 5

function getTestsQueryOptions({ page }: { page: number }) {
  return {
    queryFn: () =>
      TestsService.readTests({ skip: (page - 1) * PER_PAGE, limit: PER_PAGE }),
    queryKey: ["tests", { page }],
  }
}

export const Route = createFileRoute("/_layout/test")({
  component: TestPage,
  validateSearch: (search) => testsSearchSchema.parse(search),
})

function TestsTable() {
  const navigate = useNavigate({ from: Route.fullPath })
  const { page } = Route.useSearch()

  const { data, isLoading, isPlaceholderData } = useQuery({
    ...getTestsQueryOptions({ page }),
    placeholderData: (prevData) => prevData,
  })

  const setPage = (page: number) =>
    navigate({
      search: (prev: { [key: string]: string }) => ({ ...prev, page }),
    })

  const tests = data?.data.slice(0, PER_PAGE) ?? []
  const count = data?.count ?? 0

  if (isLoading) {
    return <PendingItems />
  }

  if (tests.length === 0) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Indicator>
            <FiSearch />
          </EmptyState.Indicator>
          <VStack textAlign="center">
            <EmptyState.Title>You don't have any tests yet</EmptyState.Title>
            <EmptyState.Description>
              Add a new test to get started
            </EmptyState.Description>
          </VStack>
        </EmptyState.Content>
      </EmptyState.Root>
    )
  }

  return (
    <>
      <Table.Root size={{ base: "sm", md: "md" }}>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader w="sm">ID</Table.ColumnHeader>
            <Table.ColumnHeader w="sm">Name</Table.ColumnHeader>
            <Table.ColumnHeader w="sm">Description</Table.ColumnHeader>
            <Table.ColumnHeader w="sm">Status</Table.ColumnHeader>
            <Table.ColumnHeader w="sm">Actions</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {tests?.map((test) => (
            <Table.Row key={test.id} opacity={isPlaceholderData ? 0.5 : 1}>
              <Table.Cell truncate maxW="sm">
                {test.id}
              </Table.Cell>
              <Table.Cell truncate maxW="sm">
                {test.name}
              </Table.Cell>
              <Table.Cell
                color={!test.description ? "gray" : "inherit"}
                truncate
                maxW="30%"
              >
                {test.description || "N/A"}
              </Table.Cell>
              <Table.Cell>
                {test.status}
              </Table.Cell>
              <Table.Cell>
                <Flex gap={2}>
                  <EditTest test={test} />
                  <DeleteTest test={test} />
                </Flex>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      <Flex justifyContent="flex-end" mt={4}>
        <PaginationRoot
          count={count}
          pageSize={PER_PAGE}
          onPageChange={({ page }) => setPage(page)}
        >
          <Flex>
            <PaginationPrevTrigger />
            <PaginationItems />
            <PaginationNextTrigger />
          </Flex>
        </PaginationRoot>
      </Flex>
    </>
  )
}

function TestPage() {
  return (
    <Container maxW="full">
      <Heading size="lg" pt={12}>
        Tests Management
      </Heading>
      <AddTest />
      <TestsTable />
    </Container>
  )
}