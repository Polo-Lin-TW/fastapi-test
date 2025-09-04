import { useMutation, useQueryClient } from "@tanstack/react-query"
import { type SubmitHandler, useForm } from "react-hook-form"

import {
  Button,
  DialogActionTrigger,
  DialogTitle,
  Input,
  Text,
  VStack,
} from "@chakra-ui/react"
import { useState } from "react"
import { FiEdit2 } from "react-icons/fi"

import { type TestPublic, type TestUpdate, TestsService } from "@/client"
import type { ApiError } from "@/client/core/ApiError"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTrigger,
} from "../ui/dialog"
import { Field } from "../ui/field"

interface EditTestProps {
  test: TestPublic
}

const EditTest = ({ test }: EditTestProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast } = useCustomToast()
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors, isDirty },
  } = useForm<TestUpdate>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      name: test.name,
      description: test.description,
      status: test.status,
    },
  })

  const mutation = useMutation({
    mutationFn: (data: TestUpdate) =>
      TestsService.updateTest({
        id: test.id,
        requestBody: data,
      }),
    onSuccess: () => {
      showSuccessToast("Test updated successfully!")
      setIsOpen(false)
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tests"] })
    },
  })

  const onSubmit: SubmitHandler<TestUpdate> = async (data) => {
    mutation.mutate(data)
  }

  const onClose = () => {
    setIsOpen(false)
    reset()
  }

  return (
    <>
      <DialogRoot
        size={{ base: "xs", md: "md" }}
        placement="center"
        open={isOpen}
        onOpenChange={({ open }) => setIsOpen(open)}
      >
        <DialogTrigger asChild>
          <Button variant="subtle" size="sm">
            <FiEdit2 fontSize="16px" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Edit Test</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Text mb={4}>Update the test details.</Text>
              <VStack gap={4}>
                <Field
                  required
                  invalid={!!errors.name}
                  errorText={errors.name?.message}
                  label="Name"
                >
                  <Input
                    id="name"
                    {...register("name", {
                      required: "Name is required.",
                    })}
                    type="text"
                  />
                </Field>
                <Field label="Description" invalid={!!errors.description}>
                  <Input
                    id="description"
                    {...register("description")}
                    type="text"
                  />
                </Field>
                <Field label="Status" invalid={!!errors.status}>
                  <Input
                    id="status"
                    {...register("status")}
                    type="text"
                  />
                </Field>
              </VStack>
            </DialogBody>
            <DialogFooter>
              <DialogActionTrigger asChild>
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
              </DialogActionTrigger>
              <Button
                type="submit"
                disabled={!isDirty || isSubmitting}
                loading={isSubmitting}
              >
                Save
              </Button>
            </DialogFooter>
          </form>
          <DialogCloseTrigger />
        </DialogContent>
      </DialogRoot>
    </>
  )
}

export default EditTest